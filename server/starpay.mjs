// starpay.mjs — STARS ARE EARNED ON THE ACCOUNT. Owner, 2026-12-10: "star earnings for all games need to be on the
// account not the device!" Until now a game counted its stars on the device (site/stars.js earn) and the wallet was
// synced; a device could write itself any number. From here a game ASKS the server, and the server pays:
//   * VERIFY OR CAP (the owner's ruling). A game whose result has a replayable record is REPLAYED here and paid what
//     that replay earned (Rainbow Pets: the whole match is refereed, the computer painters' moves too). A game with no
//     such record reports its result, and is paid once per run within its own cap. (GAMES below: one entry per game,
//     moved over one at a time; a game not in it yet still counts on the device, until the last one is moved.)
//   * SIGN IN TO EARN: a guest plays, and earns nothing.
//   * ONCE: a run is paid once, however often it is sent (its key is kept for RUN_DAYS, and a run older than that is
//     not paid at all, so a key that was forgotten cannot be sent again).
//
// One row per account, `starpay:<user>` = { rev, total, by: { <game>: stars }, runs: { <key>: day }, rp: { cleared },
// day: { <capped game>: { d, n } } (what it was paid today), once: [<name>] (paid once an account, forever), at }.
// It is never swept: it is a save. `total` is every star ever earned here; the wallet's `e.games0` is every star PAID.
// A run is put in this row FIRST (one guarded write), then the wallet is brought up to `total`; a request that stops
// between the two is finished by the next one (settle). The wallet's `games0` is the server's: a device cannot write
// it (server/stars.mjs keeps the account's own value).
//   stars-earn { game, ... } -> { paid, stars, wallet, already?, ... }
//   stars-seed { game }      -> { seed }      (a solo run that pays is begun with the server's seed)
//   stars-earned             -> { wallet, stars, total, by, cleared }
import { cleanWallet, balance, walletNotes } from '../site/stars.js';
import * as R from '../rainbowpets/js/rules.js';
import { choose } from '../rainbowpets/js/ai.js';
import * as SOLO from '../rainbowpets/js/solo.js';
import { ownedPets } from './rpcol.mjs';
import * as Marblefall from '../marblefall/js/engine.js';
import * as Pears from '../pairofpears/js/pear.js';
import * as Pokespire from '../pokespire/js/record.js';
import * as TacticaGoals from '../poketactica/js/goals.js';
import * as PE from '../pocketenhanced/js/engine/engine.js';
import { nextAction as peNextAction } from '../pocketenhanced/js/ai.js';
import { chooseAction as peChooseAction } from '../pocketenhanced/js/ai_search.js';
import * as TReplay from '../poketactica/js/replay.js';
import * as TCamp from '../poketactica/js/campaign.js';
import * as TDgn from '../poketactica/js/dungeon.js';
import * as TIw from '../poketactica/js/itemworld.js';
import * as TBattle from '../poketactica/js/engine/battle.js';
import * as Inkwell from '../inkwell/js/engine.js';
import * as Loaded from '../loaded/js/engine.js';
import * as Deepvein from '../deepvein/js/engine.js';
import * as Bubblebop from '../bubblebop/js/solo.js';   // (Bubblebop: a Micatro run on a board; its rules replay a run from its record)
import * as ShadowCircuit from '../shadowcircuit/js/engine.js';
import * as GeekRun from '../geekchess/js/run.js';
import { ladderMax } from '../geekchess/js/content/ladders.js';

export const STAR_DEVICE = 'games0';   // (the wallet's counter for stars the server paid for games: site/stars.js)
export const RUN_DAYS = 30, RUNS_MAX = 4000, PAY_MAX = 1000;
const DAY = 86_400_000, TRIES = 8;
const revOf = (r) => (r && Number.isInteger(r.rev) && r.rev > 0 ? r.rev : 0);
const num = (v) => (Number.isFinite(+v) && +v > 0 ? Math.floor(+v) : 0);
/** A run's key, short: 2 hashes of its name (a row holds thousands). */
export function runKey(name) { let a = 2166136261, b = 5381; for (const ch of String(name)) { const c = ch.charCodeAt(0); a ^= c; a = Math.imul(a, 16777619); b = (Math.imul(b, 33) + c) | 0; } return (a >>> 0).toString(36) + (b >>> 0).toString(36); }
const cleanRow = (cur, now) => {
	const today = Math.floor(now / DAY), runs = {};
	for (const [k, d] of Object.entries((cur && cur.runs) || {})) if (/^[a-z0-9]{2,16}$/.test(k) && Number.isInteger(d) && today - d <= RUN_DAYS + 1) runs[k] = d;
	const by = {}; for (const [g, v] of Object.entries((cur && cur.by) || {})) if (/^[a-z0-9]{2,16}$/.test(g) && num(v)) by[g] = num(v);
	const cleared = Array.isArray(cur && cur.rp && cur.rp.cleared) ? cur.rp.cleared.filter((x) => typeof x === 'string' && SOLO.stageById(x)) : [];
	const day = {}; for (const [g, x] of Object.entries((cur && cur.day) || {})) if (/^[a-z0-9]{2,16}$/.test(g) && x && Number.isInteger(x.d) && x.d === today) day[g] = { d: x.d, n: num(x.n) };
	// (`once`: what is paid once an account, FOREVER: a run's key is forgotten after RUN_DAYS, these never are)
	const once = [...new Set((Array.isArray(cur && cur.once) ? cur.once : []).filter((x) => typeof x === 'string' && /^[a-z0-9:_-]{3,60}$/.test(x)))].slice(0, 1000);
	const unv = {}; for (const [g, v] of Object.entries((cur && cur.unv) || {})) if (/^[a-z0-9]{2,16}$/.test(g) && num(v)) unv[g] = num(v);
	return { total: num(cur && cur.total), by, runs, rp: { cleared: [...new Set(cleared)] }, day, once, ...(Object.keys(unv).length ? { unv } : {}) };
};
/** Has this account been paid `name` (a once-an-account payment)? */
const paidOnce = (row, name) => Array.isArray(row && row.once) && row.once.includes(name);
/** The wallet is brought up to what the account has earned here. -> the wallet. */
async function settle(store, username, now) {
	for (let i = 0; i < TRIES; i++) {
		const row = cleanRow(await store.get('starpay:' + username), now), wr = await store.get('stars:' + username), w = cleanWallet(wr);
		if ((w.e[STAR_DEVICE] || 0) >= row.total) return w;
		const next = { e: { ...w.e, [STAR_DEVICE]: row.total }, s: w.s };
		if (await store.setIfRev('stars:' + username, { rev: revOf(wr) + 1, e: next.e, s: next.s, at: now, ...walletNotes(wr) }, revOf(wr))) return next;
	}
	return cleanWallet(await store.get('stars:' + username));
}
/**
 * Pay `stars` for the run named `run` of `game`, once. change(row): more to keep in the row with it (a Path stage cleared).
 * -> { paid (0 if it was paid before), already, wallet, row }.
 */
export async function award(store, username, game, run, stars, now, change = null, max = PAY_MAX) {
	const key = runKey(game + ':' + run), n = Math.min(max, num(stars));
	for (let i = 0; i < TRIES; i++) {
		const cur = await store.get('starpay:' + username), row = cleanRow(cur, now);
		if (row.runs[key] != null) return { paid: 0, already: true, wallet: await settle(store, username, now), row };
		row.runs[key] = Math.floor(now / DAY);
		const keys = Object.keys(row.runs); if (keys.length > RUNS_MAX) for (const k of keys.sort((x, y) => row.runs[x] - row.runs[y]).slice(0, keys.length - RUNS_MAX)) delete row.runs[k];
		row.total += n; if (n) row.by[game] = (row.by[game] || 0) + n;
		if (change) change(row);
		if (await store.setIfRev('starpay:' + username, { rev: revOf(cur) + 1, ...row, at: now }, revOf(cur))) return { paid: n, already: false, wallet: await settle(store, username, now), row };
	}
	return null;
}

// ---------------------------------------------------------------- RAINBOW PETS: a match against the computer, refereed
// A MATCH THAT PAYS IS BEGUN WITH THE SERVER'S SEED (owner, 2026-12-10: seeds the page made up could be tried until an
// easy one turned up). The page asks for one (stars-seed, game 'rpets') and puts 'q' or 'path-<stage>-' before it.
// A seed the page made itself is practice. (A match begun before this shipped carries the old kind of seed, the time
// alone: those are taken until RPETS_UNSIGNED_UNTIL, a day, and never after.)
const SEED_RE = /^(q|path-p[1-8]-)([0-9a-z]{7,10}-[0-9a-f]{12})$/, OLD_SEED_RE = /^(q|path-p[1-8]-)([0-9a-z]{6,12})$/;
export const RPETS_UNSIGNED_UNTIL = Date.UTC(2026, 11, 13);
/** When a Rainbow Pets match was begun: its seed is made of that moment (main.js quickSetup, pathScreen). */
const seedTime = (seed) => { const m = OLD_SEED_RE.exec(String(seed)); return m ? parseInt(m[2], 36) : NaN; };
/**
 * The record of a match against the computer -> { run, stars, change } or { error, status }. Nothing in it is taken on
 * trust: the painter's team is checked against their account, the Rivals against the mode, and every move is played
 * here; a computer painter's move must be the one the computer painter makes (ai.js is the same code, and has no dice
 * but the match's own).
 */
async function rpetsEarn({ body, store, username, now, sign }) {
	const no = (error, status = 400) => ({ error, status });
	const rec = body && body.recipe, mode = body && body.mode === 'path' ? 'path' : 'quick';
	if (!rec || typeof rec !== 'object' || !rec.setup || !Array.isArray(rec.actions) || rec.actions.length > 6000) return no('that is not a match');
	let size = 0; try { size = JSON.stringify(rec).length; } catch (e) { size = 1e9; }
	if (size > 120_000) return no('that match is too long to check');
	const su = rec.setup, given = SEED_RE.exec(String(su.seed)), age = given && sign ? seedAge(sign, username, 'rpets', given[2], now) : null;
	const t0 = age != null ? now - age : now < RPETS_UNSIGNED_UNTIL ? seedTime(su.seed) : NaN;
	if (!Number.isFinite(t0) || t0 > now + 5 * 60_000) return no('that match was not begun with the server: it is practice, and pays no stars', 403);
	if (now - t0 > RUN_DAYS * DAY) return no(`a match is paid within ${RUN_DAYS} days of its start`);
	if (!Number.isInteger(su.rev) || su.rev < 7 || su.rev > R.RP_RULES_REV) return no('that match was played on rules the server does not referee');
	if (!Array.isArray(su.seats) || su.seats.length < 2 || su.seats.length > 4) return no('that is not a match');
	const seats = su.seats.map((s) => ({ name: String((s && s.name) || '').slice(0, 24), pets: Array.isArray(s && s.pets) ? s.pets.map(String) : [], ...(s && s.cpu ? { cpu: s.cpu === 'easy' ? 'easy' : 'normal' } : {}) }));
	if (seats[0].cpu || !seats.slice(1).every((s) => s.cpu)) return no('a match against the computer is 1 painter and computer painters');
	const mine = await ownedPets(store, username), gone = seats[0].pets.filter((p) => !mine.has(p));
	if (gone.length) return no('a Pet in that team is not yours', 403);
	const opts = {}; for (const k of R.OPTION_KEYS) if (su.opts && su.opts[k]) opts[k] = true;
	const cur = cleanRow(await store.get('starpay:' + username), now);
	let stage = null;
	if (mode === 'path') {
		stage = SOLO.stageById(String(body.stage || ''));
		if (!stage || !String(su.seed).startsWith('path-' + stage.id + '-')) return no('that is not a stage of the Painter\'s Path');
		if (!SOLO.stageOpen(stage.id, cur.rp.cleared)) return no('that stage is not open yet: win the one before it', 403);
		const want = JSON.stringify(stage.foes.map((f) => [f.cpu, f.pets])), got = JSON.stringify(seats.slice(1).map((s) => [s.cpu, s.pets]));
		if (want !== got || su.tagTeam || JSON.stringify(Object.keys(opts).sort()) !== JSON.stringify(Object.keys(stage.opts).filter((k) => stage.opts[k]).sort())) return no('that is not how that stage is set');
	}
	const setup = { seed: String(su.seed), rev: su.rev, opts, seats, ...(su.tagTeam && mode !== 'path' ? { tagTeam: true } : {}) };
	const S = R.newMatch(setup);
	if (!S) return no('that match cannot be set up');
	for (const step of rec.actions) {
		if (!Array.isArray(step) || S.over) return no('that match does not replay');
		const [seat, a] = step, P = R.playerOf(S, seat);
		if (!P || !a || typeof a !== 'object') return no('that match does not replay');
		if (P.cpu) {   // (a computer painter's move is the computer painter's own)
			if (R.toAct(S) !== seat) return no('that match does not replay');
			const want = choose(S, seat, P.cpu) || R.idleAction(S);
			if (JSON.stringify(want) !== JSON.stringify(a)) return no('a computer painter did not make that move');
		}
		if (R.act(S, seat, a)) return no('that match does not replay');
	}
	if (!S.over || !R.wonBy(S.over, 'a')) return no('that match was not won', 409);
	const side = R.sideOf(S, 'a'), levels = seats.filter((s, i) => s.cpu && !side.includes(R.SEATS[i])).map((s) => s.cpu);
	const stars = SOLO.winStars(mode, levels, stage, cur.rp.cleared);
	return { run: 'solo:' + (age != null ? given[2] : setup.seed), stars, /* (the server's seed pays once, whatever is put before it) */ change: stage ? (row) => { if (!row.rp.cleared.includes(stage.id)) row.rp.cleared.push(stage.id); } : null };
}

// ---------------------------------------------------------------- THE SOLO RUNS: Marblefall, Inkwell, Loaded, Deepvein, Shadow Circuit
// A run is its seed and the actions taken, and the game's own rules replay it exactly (engine.js replay), so the server
// plays the run again and pays what it cleared. One thing a replay cannot tell is whether the painter CHOSE the seed
// (a seed met before can be played perfectly). So a run that pays is begun by asking the server for its seed
// (stars-seed): the seed is the moment it was asked for and the server's own signature of that moment, the account and
// the game. Nobody else can make one, it is good for RUN_DAYS, and it pays once. A run on any other seed (typed in, a
// link, a guest's, an offline one) is practice: it plays the same and pays nothing.
const SOLO_RUNS = Object.freeze({ marblefall: Marblefall, loaded: Loaded, deepvein: Deepvein, bubblebop: Bubblebop, inkwell: Inkwell, shadowcircuit: ShadowCircuit });
// INKWELL AND SHADOW CIRCUIT NEED DATA to play a run again: Inkwell its dictionary, Shadow Circuit the Pokemon data and
// its roster. The server reads those from the site itself (the same files the page loads) the first time such a run
// is claimed, and keeps them for as long as this copy of the server lives. (Owner, 2026-12-10: "Yes, verify both"; they
// were paid on the page's word within a cap before. The owner's Cloudflare plan is the paid one: the time it takes is
// allowed.) If the files cannot be read the claim is refused with 503, and nothing is used up.
const J = (t) => JSON.parse(t);
let pokeData = null;
/** The Pokemon data Poketactica's rules read (the files its page loads), read once. Rejects if a file cannot be read. */
function pokemonData(get) {
	if (!pokeData) pokeData = Promise.all(['/overworld/data/species_battle.json', '/overworld/data/species_abilities.json', '/overworld/data/species_extra.json', '/overworld/data/moves_battle.json', '/poketactica/data/move_shapes.json', '/poketactica/data/ability_shapes.json'].map(get))
		.then((a) => { const [species, abilities, extra, moves, shapes, abilityShapes] = a.map(J); return { species, abilities, extra, moves, shapes, abilityShapes }; }, (e) => { pokeData = null; throw e; });
	return pokeData;
}
const SOLO_DATA = Object.freeze({
	inkwell: async (get) => { Inkwell.setWords((await get('/inkwell/data/words_v' + Inkwell.DICT_VERSION + '.txt')).split(/\r?\n/).filter(Boolean), Inkwell.DICT_VERSION); },
	shadowcircuit: async (get) => {
		const [data, rows] = await Promise.all([pokemonData(get), get('/shadowcircuit/data/roster_v' + ShadowCircuit.ROSTER_VERSION + '.json').then(J)]);
		ShadowCircuit.setData(data, rows, ShadowCircuit.ROSTER_VERSION);
	},
});
const soloReady = {};
/** The game's data, read once. -> true, or false if it could not be read (asked again at the next claim). */
async function soloData(game, getStatic) {
	if (!SOLO_DATA[game]) return true;
	if (!getStatic) return false;
	if (!soloReady[game]) soloReady[game] = SOLO_DATA[game](getStatic).then(() => true, () => { soloReady[game] = null; return false; });
	return soloReady[game];
}
const SEED_SIGNED = /^([0-9a-z]{7,10})-([0-9a-f]{12})$/;
/** The seed the server gives `username` for a run of `game` begun at `t` (ms). sign: the server's own (mp.mjs). */
export const seedFor = (sign, username, game, t) => t.toString(36) + '-' + sign('starseed:' + username + ':' + game + ':' + t).slice(0, 12);
/** Is this a seed the server gave this account for this game, and how old is it: -> ms since, or null. */
export function seedAge(sign, username, game, seed, now) {
	const m = SEED_SIGNED.exec(String(seed)); if (!m) return null;
	const t = parseInt(m[1], 36);
	return Number.isFinite(t) && seedFor(sign, username, game, t) === seed ? now - t : null;
}
// SHADOW CIRCUIT KEEPS A DAY'S LIMIT. Its record names the teams it fought, and those come from the page (other players'
// shadows): the replay proves the fights went as recorded, not that those were the teams offered. So, as for
// Poketactica (owner, 2026-12-10: "replay to confirm", the cap stays as a backstop), a day pays at most SOLO_DAY of it.
export const SOLO_DAY = Object.freeze({ shadowcircuit: 600 });
export const UNVERIFIED_DAY = 10;   // (whole runs a day paid on the page's word, only while the game's data cannot be read)
const soloEarn = (game) => async ({ body, store, username, now, sign, getStatic }) => {
	const E = SOLO_RUNS[game], no = (error, status = 400) => ({ error, status });
	const seed = String((body && body.seed) || ''), acts = body && body.acts;
	if (typeof acts !== 'string' || acts.length > 6000) return no('that is not a run');
	const age = sign ? seedAge(sign, username, game, seed, now) : null;
	if (age === null) return no('that run was not begun with the server: it is practice, and pays no stars', 403);
	if (age < -5 * 60_000 || age > RUN_DAYS * DAY) return no(`a run is paid within ${RUN_DAYS} days of its start`);
	if (!(await soloData(game, getStatic))) {
		// THE DATA COULD NOT BE READ. Rather than leave the painter unpaid, the run is paid as it was before these two games
		// were verified: on what the page says it cleared, within a whole run's worth and UNVERIFIED_DAY whole runs a day.
		// The row counts it (row.unv), so it can be seen that this happened.
		const cleared = Math.floor(+(body && body.cleared)), won = !!(body && body.won), whole = E.LEVELS * E.STARS.PER_LEVEL + E.STARS.WIN;
		if (!(body && body.cleared != null) || !Number.isInteger(cleared) || cleared < 0 || cleared > E.LEVELS || (won && cleared !== E.LEVELS)) return no('the server could not read that game\'s data just now: try again', 503);
		const today = Math.floor(now / DAY), had = dayOf(await store.get('starpay:' + username), game, today), stars = Math.max(0, Math.min(cleared * E.STARS.PER_LEVEL + (won ? E.STARS.WIN : 0), UNVERIFIED_DAY * whole - had));
		return { run: 'run:' + seed, stars, change: (row) => { row.day = { ...(row.day || {}), [game]: { d: today, n: dayOf(row, game, today) + stars } }; row.unv = { ...(row.unv || {}), [game]: ((row.unv || {})[game] || 0) + 1 }; } };
	}
	// (a game may call a run practice by its record alone: Bubblebop's runs with a mod on)
	if (E.practiceRun) { const why = E.practiceRun(acts); if (why) return no(why, 403); }
	let S = null; try { S = E.replay(seed, acts); } catch (e) { S = null; }
	if (!S) return no('that run does not replay');
	const worth = E.starsFor(S);
	if (!SOLO_DAY[game]) return { run: 'run:' + seed, stars: worth };
	const today = Math.floor(now / DAY), had = dayOf(await store.get('starpay:' + username), game, today), stars = Math.max(0, Math.min(worth, SOLO_DAY[game] - had));
	return { run: 'run:' + seed, stars, change: (row) => { row.day = { ...(row.day || {}), [game]: { d: today, n: dayOf(row, game, today) + stars } }; } };
};

// PAIR OF PEARS (verified): a run is its seed and what was done (pairofpears/js/pear.js: one character an action). The
// server plays it again and pays the Stars the run holds at that point (a run pays what it had when it ended or was
// given up). Every action must be one the rules take: a record that stops short is refused.
const pearsEarn = async ({ body, username, now, sign }) => {
	const no = (error, status = 400) => ({ error, status });
	const seed = String((body && body.seed) || ''), acts = String((body && body.acts) || '');
	if (acts.length > 20_000 || !Pears.ACTIONS_RE.test(acts)) return no('that is not a record of that game');
	const age = sign ? seedAge(sign, username, 'pears', seed, now) : null;
	if (age === null) return no('that run was not begun with the server: it is practice, and pays no stars', 403);
	if (age < -5 * 60_000 || age > RUN_DAYS * DAY) return no(`a run is paid within ${RUN_DAYS} days of its start`);
	let S = null; try { S = Pears.replay(seed, acts); } catch (e) { S = null; }
	if (!S || S.seed !== seed || S.actions !== acts) return no('that record does not play');
	// (owner, 2026-12-10: "pay the full run". A run the server has played again is paid all the Stars it holds, with no per-run limit)
	return { run: 'run:' + seed, stars: Math.max(0, Math.floor(+S.stars) || 0), max: PEARS_MAX };
};
export const PEARS_MAX = 1_000_000;
// POKESPIRE (verified): a run is its seed (the server's), its campaign ('' a random region) and what was done
// (pokespire/js/record.js: two letters an action, its place among the moves the rules took then). The server plays it
// again with the game's own rules, and pays what the finished run earned (the owner, 2026-12-13: about 100 a full run:
// 2 a fight won, 10 a Gym, 10 an Elite Four member, 30 the Champion), plus 100 the first time an account becomes a
// canon region's Champion (once an account, for ever: 'pokespire:champ:<region>').
export const POKESPIRE_MAX = 400;
const pokespireEarn = async ({ body, store, username, now, sign }) => {
	const no = (error, status = 400) => ({ error, status });
	const seed = String((body && body.seed) || ''), campaign = String((body && body.campaign) || ''), acts = String((body && body.acts) || '');
	if (!Pokespire.ACTS_RE.test(acts) || acts.length > Pokespire.MAX_ACTS || !Pokespire.CAMPAIGN_RE.test(campaign)) return no('that is not a record of that game');
	const age = sign ? seedAge(sign, username, 'pokespire', seed, now) : null;
	if (age === null) return no('that run was not begun with the server: it is practice, and pays no stars', 403);
	if (age < -5 * 60_000 || age > RUN_DAYS * DAY) return no(`a run is paid within ${RUN_DAYS} days of its start`);
	// (a run is played and paid by the rules it began with; a run begun since the newer rules cannot claim the older ones)
	const rules = Pokespire.rulesOf(acts);
	if (rules == null) return no('that record does not play');
	// (S7: a harder level is the account's to have opened: the run below it, won, played here again and paid)
	const level = Pokespire.levelOf(acts);
	if (level == null) return no('that record does not play');
	if (!Pokespire.rulesInTime(rules, now - age)) return no('that run was begun after the rules changed: it is played by the new ones');
	let out = null; try { out = Pokespire.replay(seed, campaign, acts); } catch (e) { out = null; }
	if (!out || !out.done || out.n !== Pokespire.count(acts)) return no('that record does not play');
	if (out.R.phase !== 'won' && out.R.phase !== 'lost') return no('that run is not over yet');
	const row0 = await store.get('starpay:' + username);
	if (level > 0 && !paidOnce(row0, Pokespire.LEVEL_KEY(level))) return no('that level is not open on this account yet: win the one below it first', 403);
	const opens = Pokespire.opensLevel(out.R);
	const once = Pokespire.onceFor(out.R).filter((name) => !paidOnce(row0, name));
	const stars = Pokespire.starsFor(out.R) + once.length * Pokespire.STARS.firstChampion;
	return { run: 'run:' + seed, stars, max: POKESPIRE_MAX, change: (row) => { for (const name of [...once, ...(opens ? [Pokespire.LEVEL_KEY(opens)] : [])]) if (!row.once.includes(name)) row.once = [...row.once, name]; } };
};
/** S7: the highest Pokespire level open on an account (0: only the plain game). */
export const pokespireLevel = (row) => { let n = 0; while (n < Pokespire.MAX_LEVEL && paidOnce(row, Pokespire.LEVEL_KEY(n + 1))) n++; return n; };
// POKETACTICA (capped). Its battles are not played again here (the figurines are on the device). Three kinds of claim:
//   run    a battle, a Tower Defense run or a Mystery Maze run, reported with a ticket: once a ticket, at most RUN_MAX,
//          and DAY_MAX a day from runs;
//   goal   a milestone by its id: the server's own value for it (poketactica/js/goals.js), once an account;
//   daily  one of the day's three tasks by its id: the server's own value, once that day.
export const TACTICA = Object.freeze({ RUN_MAX: 600, DAY_MAX: 1500 });
const TACTICA_GOALS = Object.freeze(Object.fromEntries(TacticaGoals.MILESTONES.map((m) => [m.id, m.stars])));
/**
 * A POKETACTICA BATTLE, REFEREED (owner, 2026-12-10: "Replay to confirm": the server replays the battle, checks it was
 * really won, and works out the reward itself; the day's cap stays, since the squad is whatever the page says it owns).
 * The claim carries the battle's own replay (replay.js: seed, setup, actions) and what it was: { t: 'map', id, hard?,
 * ladder? } | { t: 'dungeon', seed, floor, door? } | { t: 'item', seed, floor, id } | { t: 'training' }.
 *   1. THE BATTLE IS THE ONE THAT PLACE GIVES: the map and the foes are built again here from the place and the battle's
 *      seed (campaign.js campaignSetup, the page's own road) and must equal the recipe's. A map with weaker foes, or a
 *      floor 90 fought against floor 1's, is not that battle.
 *   2. IT IS PLAYED AGAIN with the game's rules. Not won: nothing.
 *   3. THE STARS ARE WORKED OUT HERE: the Bonus Gauge the replayed battle filled (half in Training), a Story map's
 *      first clear and its hard set's (each once an account, for ever), a Ladder rung's first clear (once), a Dungeon
 *      floor's stars and its treasure foe's, an Item World floor's.
 * -> { stars, once: [names to remember] } | { error, status } | null (the data could not be read)
 */
async function tacticaBattle(body, row, getStatic) {
	const no = (error, status = 400) => ({ error, status });
	let data = null; try { data = getStatic ? await pokemonData(getStatic) : null; } catch (e) { data = null; }
	if (!data) return null;
	const r = typeof body.code === 'string' && body.code.length <= 400_000 ? await TReplay.unpackRecipe(body.code).catch(() => null) : null;
	if (!r || r.kind || r.setup.pvp) return no('that is not the record of a battle');
	const w = body.what && typeof body.what === 'object' ? body.what : {}, t = String(w.t || ''), floor = Math.floor(+w.floor), seedOf = String(w.seed || '');
	let m = null, play = r;   // (play: the battle to play again)
	if (t === 'map') m = Number.isInteger(+w.ladder) && +w.ladder >= 1 ? TCamp.mapOf({ ladder: +w.ladder }) : TCamp.mapById(String(w.id)) ? TCamp.mapOf({ id: String(w.id), hard: !!w.hard }) : null;
	else if (t === 'dungeon') m = /^[a-z0-9]{1,24}$/.test(seedOf) && floor >= 1 && floor <= 100000 ? TDgn.genFloor(seedOf, floor, data, w.door || null) : null;
	else if (t === 'item') m = /^[a-z0-9]{1,24}$/.test(seedOf) && floor >= 1 && floor <= 1000 ? TIw.itemFloor(seedOf, floor, String(w.id || ''), data) : null;
	else if (t !== 'training') return no('that is not a place a battle is fought');
	if (t !== 'training') {
		if (!m) return no('that is not a place a battle is fought');
		// (the page's own road: main.js startBattle. The player's figurines are the page's; everything else is built here)
		const full = { ...TCamp.campaignSetup(m, r.setup.player, data, r.seed), rev: r.setup.rev, perma: true }, want = TReplay.recipeOf(r.seed, full, []).setup;
		const rest = (s) => JSON.stringify({ ...s, player: 0 });
		if (rest(want) !== rest(r.setup)) return no('that battle is not the one that place gives', 403);
		// (a recipe keeps the map and the figurines; the place's goal and its treasure foe are in the setup built here: the
		// battle is played again as the page played it)
		play = { ...r, setup: full };
	}
	let S = null; try { S = TReplay.replayTo(play, play.actions.length, data); } catch (e) { S = null; }
	if (!S) return no('that battle does not replay');
	if (S.over !== 'won') return { stars: 0, once: [] };
	// (LATE: a battle a guest won, claimed after signing in. Owner, 2026-12-10: "Pay on sign-in": the once-only rewards wait
	// for the account; what a guest's battle earned besides them is not paid)
	let stars = 0; const once = [], late = !!w.late;
	if (!late) for (const b of (TBattle.results(S).bonus || [])) if (b && b.kind === 'stars') stars += t === 'training' ? Math.ceil(num(b.n) / 2) : num(b.n);
	const first = (name, n) => { if (!paidOnce(row, name)) { stars += num(n); once.push(name); } };
	if (t === 'map' && m.ladder) first('tactica:ladder:' + m.ladder, m.reward.stars);
	else if (t === 'map' && m.hard) first('tactica:hard:' + m.id, m.reward.stars);
	else if (t === 'map') first('tactica:map:' + m.id, m.reward.stars);
	else if (late) { /* nothing here is paid once only */ }
	else if (t === 'dungeon') { stars += num(m.reward.stars); const tr = S.units.find((u) => u.treasure); if (tr && !tr.fled) stars += TDgn.treasureStars(m.floor); }
	else if (t === 'item') stars += num(m.reward.stars);
	return { stars, once };
}
const tacticaEarn = async ({ body, store, username, now, sign, getStatic }) => {
	const no = (error, status = 400) => ({ error, status }), kind = String((body && body.kind) || ''), id = String((body && body.id) || '');
	if (kind === 'goal') {
		if (!Object.prototype.hasOwnProperty.call(TACTICA_GOALS, id)) return no('that is not a milestone');
		const name = 'tactica:goal:' + id, was = paidOnce(await store.get('starpay:' + username), name);
		return { run: 'goal:' + id, stars: was ? 0 : TACTICA_GOALS[id], change: (row) => { if (!row.once.includes(name)) row.once = [...row.once, name]; } };
	}
	if (kind === 'daily') {
		const day = Math.floor(+(body && body.day)), ok = [TacticaGoals.dayOf(now), TacticaGoals.dayOf(now - DAY)].includes(day);   // (yesterday's: a claim made across midnight)
		const t = ok ? TacticaGoals.dailyOf(day).find((x) => x.id === id) : null;
		return t ? { run: 'daily:' + day + ':' + id, stars: t.stars } : no('that is not one of the day\'s tasks');
	}
	if (kind !== 'run' && kind !== 'battle') return no('that is not a result of that game');
	const seed = String((body && body.seed) || ''), age = sign ? seedAge(sign, username, 'tactica', seed, now) : null;
	if (age === null) return no('that was not begun with the server: it pays no stars', 403);
	if (age < -5 * 60_000 || age > RUN_DAYS * DAY) return no(`a run is paid within ${RUN_DAYS} days of its start`);
	const said = +(body && body.stars);
	if (kind === 'run' && (!Number.isInteger(said) || said < 0 || said > TACTICA.RUN_MAX)) return no('that is not a result of that game');   // (a battle's stars are worked out here: what the page says is only used if the data cannot be read)
	const row0 = await store.get('starpay:' + username), today = Math.floor(now / DAY), had = dayOf(row0, 'tactica', today);
	// a battle: refereed (tacticaBattle). If the Pokemon data cannot be read, it is paid as a run is, on the page's word, and counted
	let worth = Math.max(0, Math.min(TACTICA.RUN_MAX, Math.floor(said) || 0)), once = [], unverified = false;
	if (kind === 'battle') { const b = await tacticaBattle(body, row0, getStatic); if (b && b.error) return b; if (b) { worth = Math.min(TACTICA.RUN_MAX, b.stars); once = b.once; } else unverified = true; }
	const stars = Math.max(0, Math.min(worth, TACTICA.DAY_MAX - had));
	return { run: 'run:' + seed, stars, change: (row) => { row.day = { ...(row.day || {}), tactica: { d: today, n: dayOf(row, 'tactica', today) + stars } }; for (const name of once) if (!row.once.includes(name)) row.once = [...row.once, name]; if (unverified) row.unv = { ...(row.unv || {}), tactica: ((row.unv || {}).tactica || 0) + 1 }; } };
};
export const DESCENT = Object.freeze({ RUN_MAX: 150, FLOOR: 5, PER_MIN: 6, DAY_MAX: 600 });
/** The most a Descent run whose ticket is `age` ms old can be paid. */
export const descentAllowed = (age) => Math.min(DESCENT.RUN_MAX, DESCENT.FLOOR + Math.floor(Math.max(0, age) / 60_000) * DESCENT.PER_MIN);
const descentEarn = async ({ body, store, username, now, sign }) => {
	const no = (error, status = 400) => ({ error, status });
	const seed = String((body && body.seed) || ''), age = sign ? seedAge(sign, username, 'descent', seed, now) : null;
	if (age === null) return no('that run was not begun with the server: it is practice, and pays no stars', 403);
	if (age < -5 * 60_000 || age > RUN_DAYS * DAY) return no(`a run is paid within ${RUN_DAYS} days of its start`);
	const said = +(body && body.stars);
	if (!Number.isInteger(said) || said < 0 || said > DESCENT.RUN_MAX) return no('that is not a result of that game');
	const today = Math.floor(now / DAY), had = dayOf(await store.get('starpay:' + username), 'descent', today);
	const stars = Math.max(0, Math.min(said, descentAllowed(age), DESCENT.DAY_MAX - had));
	return { run: 'run:' + seed, stars, change: (row) => { row.day = { ...(row.day || {}), descent: { d: today, n: dayOf(row, 'descent', today) + stars } }; } };
};
/** What a capped game has paid an account today. */
const dayOf = (row, game, today) => { const x = row && row.day && row.day[game]; return x && x.d === today ? num(x.n) : 0; };

/** The games that are paid here, and how each one's result is checked. (One entry per game, as each is moved over.) */
// POCKET ENHANCED (capped). What it earns is reported by kind, each claim under its own key (paid once a key), within
// what one claim of that kind can be worth and what that kind can pay in a day, and POCKET_DAY in all. (The timed
// inbox is not here: the server keeps it itself and pays it in pkinbox-claim, server/pocket_trade.mjs.)
//   kind: [the most for one claim, the most in a day]
export const POCKET = Object.freeze({ match: [200, 3000], daily: [300, 300], set: [2000, 4000], mission: [2000, 4000], solo: [1000, 5000], draft: [600, 1800], event: [100, 300], trainer: [300, 1500], refund: [2000, 2000] });
export const POCKET_DAY = 8000;
/**
 * A POCKET ENHANCED MATCH AGAINST THE COMPUTER, REFEREED (owner, 2026-12-11: "Fixed thinking steps, full check").
 * The claim carries the match's own record (save.js recipeOf: the config and every action). It is played again here:
 *   * the player's actions must be ones the rules take;
 *   * EVERY ACTION OF A COMPUTER PLAYER MUST BE THE ONE THE COMPUTER PLAYS: ai.js / ai_search.js are the page's own code and
 *     have no clock and no dice of their own, so the play is the same here. (A play the engine refuses is passed over,
 *     as the page does.) A record whose computer passed its turns, or attacked the wrong target, is not a match.
 *   * the match must be over, and past its second turn (the page pays no match shorter).
 * -> { stars: 200 for a win, 100 for a match played, seed } | { error, status }
 * Not checked: that the player owns the cards of their deck (the collection is on the device), nor which deck the
 * computer was given. The limits of kind 'match' stay for that.
 */
function pocketMatch(rec) {
	const no = (error, status = 400) => ({ error, status });
	if (!rec || typeof rec !== 'object' || rec.v !== PE.ENGINE_VERSION || !rec.config || !Array.isArray(rec.actions) || rec.actions.length > 4000) return no('that is not the record of a match');
	let size = 0; try { size = JSON.stringify(rec).length; } catch (e) { size = 1e9; }
	if (size > 400_000) return no('that match is too long to check');
	const config = rec.config, players = Array.isArray(config.players) ? config.players : [];
	if (players.length < 2 || players.length > 4 || players.filter((p) => p && !p.ai).length !== 1 || !players[0] || players[0].ai || config.tutorial) return no('a match against the computer is 1 player and computer players');
	const easy = /:[bi]\d+$/.test(String(config.solo || '')) || config.bots === 'easy';
	const actor = (S) => (S.pending ? S.pending.seat : S.phase === 'setup' ? (S.players.find((p) => !p.setup && !p.eliminated) || {}).seat : S.current);
	const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
	let S = null;
	try {
		S = PE.createGame(config);
		for (let i = 0; i < rec.actions.length; i++) {
			if (S.over) return no('that record goes on after the match was over');
			const a = rec.actions[i], seat = actor(S);
			if (seat != null && S.players[seat] && S.players[seat].ai) {
				const banned = new Set(); let ok = false;
				for (let t = 0; t < 60 && !ok; t++) {
					const want = (easy ? peNextAction(PE.view(S, seat), banned) : peChooseAction(S, seat, banned)) || { t: 'execute', seat, commands: [null, null] };
					if (same(want, a)) { try { PE.apply(S, a); ok = true; } catch (e) { if (!e || !e.refused) throw e; banned.add(JSON.stringify(want)); S = PE.replay(config, rec.actions.slice(0, i)); } continue; }
					// (not what is recorded: the page passes over a play the engine refuses, and only then. Would the engine take it?)
					const T = PE.replay(config, rec.actions.slice(0, i)); let refused = false;
					try { PE.apply(T, want); } catch (e) { if (!e || !e.refused) throw e; refused = true; }
					if (!refused) return no('that is not what the computer player plays', 403);
					banned.add(JSON.stringify(want));
				}
				if (!ok) return no('that is not what the computer player plays', 403);
			} else PE.apply(S, a);
		}
	} catch (e) { return no('that match does not replay'); }
	if (!S || !S.over) return no('that match is not over');
	if (!(S.turn >= 3)) return { stars: 0, seed: String(config.seed) };
	return { stars: (S.over.winner === 0 ? 2 : 1) * 100, seed: String(config.seed) };
}
const pocketEarn = async ({ body, store, username, now }) => {
	const no = (error, status = 400) => ({ error, status }), kind = String((body && body.kind) || ''), key = String((body && body.key) || ''), lim = Object.prototype.hasOwnProperty.call(POCKET, kind) ? POCKET[kind] : null;
	if (!lim || !/^[A-Za-z0-9:_.-]{6,80}$/.test(key)) return no('that is not a result of that game');
	const said = +(body && body.stars);
	if (!Number.isInteger(said) || said < 0 || said > lim[0]) return no('that is not a result of that game');
	const today = Math.floor(now / DAY), row = await store.get('starpay:' + username), hadKind = dayOf(row, 'pk' + kind, today), hadAll = dayOf(row, 'pocket', today);
	// a match against the computer comes with its record: it is refereed, and paid what it works out (once a match's seed)
	let worth = said, runName = kind + ':' + key;
	if (kind === 'match' && body.recipe) { const m = pocketMatch(body.recipe); if (m.error) return m; worth = m.stars; runName = 'match:seed:' + m.seed.slice(0, 80); }
	const stars = Math.max(0, Math.min(worth, lim[1] - hadKind, POCKET_DAY - hadAll));
	return { run: runName, stars, change: (r) => { r.day = { ...(r.day || {}), ['pk' + kind]: { d: today, n: dayOf(r, 'pk' + kind, today) + stars }, pocket: { d: today, n: dayOf(r, 'pocket', today) + stars } }; } };
};
// b333ps (capped, as Descent is: a day is driven in a 3D city, which the server does not play). A day is begun with a
// ticket; on sleeping it reports its stars ($10 of the day is one), and is paid once, within a day's most, 5 + 6 a
// minute since the ticket, and DAY_MAX a real day.
export const B333PS = Object.freeze({ RUN_MAX: 100, FLOOR: 5, PER_MIN: 6, DAY_MAX: 400 });
const b333psEarn = async ({ body, store, username, now, sign }) => {
	const no = (error, status = 400) => ({ error, status });
	const seed = String((body && body.seed) || ''), age = sign ? seedAge(sign, username, 'b333ps', seed, now) : null;
	if (age === null) return no('that day was not begun with the server: it pays no stars', 403);
	if (age < -5 * 60_000 || age > RUN_DAYS * DAY) return no(`a day is paid within ${RUN_DAYS} days of its start`);
	const said = +(body && body.stars);
	if (!Number.isInteger(said) || said < 0 || said > B333PS.RUN_MAX) return no('that is not a result of that game');
	const today = Math.floor(now / DAY), had = dayOf(await store.get('starpay:' + username), 'b333ps', today);
	const stars = Math.max(0, Math.min(said, B333PS.FLOOR + Math.floor(Math.max(0, age) / 60_000) * B333PS.PER_MIN, B333PS.DAY_MAX - had));
	return { run: 'run:' + seed, stars, change: (row) => { row.day = { ...(row.day || {}), b333ps: { d: today, n: dayOf(row, 'b333ps', today) + stars } }; } };
};
// GEEK CHESS (verified, the owner 2026-12-23: "spot-check + cap"). A run is its seed and its record (geekchess/js/run.js:
// every action as its place in the legal list of the moment), so the server plays the whole run again. The record holds the
// opponent's moves too, and a forged opponent (one that played badly on purpose) would replay just as well: so the server
// also thinks again for GEEK.CHECKS of them, picked at random, at the record's level and seed; one that differs and the run
// pays nothing. And like Descent, a run pays no more than its time allows (GEEK.FLOOR + GEEK.PER_MIN a minute).
export const GEEK = Object.freeze({ CHECKS: 10, FLOOR: 5, PER_MIN: 6, MAX: 12000 });
const pick = (n, k, rnd) => { const all = [...Array(n).keys()]; for (let i = n - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [all[i], all[j]] = [all[j], all[i]]; } return all.slice(0, k); };
const geekchessEarn = async ({ body, username, now, sign, random }) => {
	const no = (error, status = 400) => ({ error, status });
	const seed = String((body && body.seed) || ''), acts = String((body && body.acts) || '');
	if (acts.length > GEEK.MAX || !GeekRun.RECORD_RE.test(acts)) return no('that is not a record of that game');
	const age = sign ? seedAge(sign, username, 'geekchess', seed, now) : null;
	if (age === null) return no('that run was not begun with the server: it is practice, and pays no stars', 403);
	if (age < -5 * 60_000 || age > RUN_DAYS * DAY) return no(`a run is paid within ${RUN_DAYS} days of its start`);
	let run = null, foes = null;
	try { foes = GeekRun.enemyMoves(seed, acts); run = GeekRun.replayRecord(seed, acts); } catch (e) { run = null; }
	if (!run) return no('that record does not play');
	if (run.phase !== 'won' && run.phase !== 'lost') return no('that run has not ended');
	const rnd = random || Math.random;
	for (const i of pick(foes.length, GEEK.CHECKS, rnd)) if (!GeekRun.aiAgrees(foes[i].run, foes[i].a)) return no('the opponent in that record did not play as it would', 403);
	const stars = Math.max(0, Math.min(GeekRun.starsFor(run), GEEK.FLOOR + Math.floor(Math.max(0, age) / 60_000) * GEEK.PER_MIN));
	// the LADDER (the owner, 2026-12-23): a run WON at a level that was open opens the next one, on the account (a 'once' key)
	const mode = run.mode || 'passant', L = run.ladder || 0, won = run.phase === 'won' || run.starsWon !== undefined;
	return { run: 'run:' + seed, stars, change: (row) => { if (won && L <= geekchessLevel(row, mode) && L < ladderMax(mode)) { const name = 'gc:' + mode + ':' + (L + 1); if (!row.once.includes(name)) row.once = [...row.once, name]; } } };
};
/** The ladder levels open to an account, per ruleset: { passant, gambit, rook, usurp } (0: only the base). */
export const geekchessLevel = (row, mode) => { let n = 0; while (n < ladderMax(mode) && paidOnce(row, 'gc:' + mode + ':' + (n + 1))) n++; return n; };
export const geekchessLevels = (row) => Object.fromEntries(['passant', 'gambit', 'rook', 'usurp'].map((m) => [m, geekchessLevel(row, m)]));
const GAMES = Object.freeze({ geekchess: geekchessEarn, b333ps: b333psEarn, pocket: pocketEarn, rpets: rpetsEarn, ...Object.fromEntries(Object.keys(SOLO_RUNS).map((g) => [g, soloEarn(g)])), descent: descentEarn, pears: pearsEarn, pokespire: pokespireEarn, tactica: tacticaEarn });
export const paidHere = (game) => Object.prototype.hasOwnProperty.call(GAMES, game);

export async function handleStarpay(ctx) {
	const { action, body, store, username, json, now } = ctx;
	if (!username) return json({ error: 'sign in to earn stars' }, 401);
	if (action === 'stars-earned') {   // (what the account has earned here, and its Path: for a page that has just signed in)
		const row = cleanRow(await store.get('starpay:' + username), now), wallet = await settle(store, username, now);
		return json({ wallet, stars: balance(wallet), total: row.total, by: row.by, cleared: row.rp.cleared, levels: { pokespire: pokespireLevel(row), geekchess: geekchessLevels(row) } });
	}
	if (action === 'stars-seed') {   // (a run that pays is begun here: the solo runs above)
		const g = String((body && body.game) || '');
		if ((!SOLO_RUNS[g] && g !== 'geekchess' && g !== 'descent' && g !== 'pears' && g !== 'pokespire' && g !== 'tactica' && g !== 'b333ps' && g !== 'rpets') || !ctx.sign) return json({ error: 'that game takes no seed from the server' }, 400);
		return json({ seed: seedFor(ctx.sign, username, g, now) });
	}
	if (action !== 'stars-earn') return json({ error: 'unknown action' }, 400);
	const game = String((body && body.game) || '');
	if (!paidHere(game)) return json({ error: 'that game is not paid here' }, 400);
	const r = await GAMES[game](ctx);
	if (r.error) return json({ error: r.error }, r.status || 400);
	const a = await award(store, username, game, r.run, r.stars, now, r.change, r.max || PAY_MAX);
	if (!a) return json({ error: 'busy: try again' }, 409);
	return json({ paid: a.paid, already: a.already, wallet: a.wallet, stars: balance(a.wallet), cleared: a.row.rp.cleared, ...(game === 'pokespire' ? { levels: { pokespire: pokespireLevel(a.row) } } : game === 'geekchess' ? { levels: { geekchess: geekchessLevels(a.row) } } : {}) });
}
