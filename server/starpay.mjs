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
// One row per account, `starpay:<user>` = { rev, total, by: { <game>: stars }, runs: { <key>: day }, rp: { cleared }, at }.
// It is never swept: it is a save. `total` is every star ever earned here; the wallet's `e.games0` is every star PAID.
// A run is put in this row FIRST (one guarded write), then the wallet is brought up to `total`; a request that stops
// between the two is finished by the next one (settle). The wallet's `games0` is the server's: a device cannot write
// it (server/stars.mjs keeps the account's own value).
//   stars-earn { game, ... } -> { paid, stars, wallet, already?, ... }
import { cleanWallet, balance, walletNotes } from '../site/stars.js';
import * as R from '../rainbowpets/js/rules.js';
import { choose } from '../rainbowpets/js/ai.js';
import * as SOLO from '../rainbowpets/js/solo.js';
import { ownedPets } from './rpcol.mjs';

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
	return { total: num(cur && cur.total), by, runs, rp: { cleared: [...new Set(cleared)] } };
};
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
export async function award(store, username, game, run, stars, now, change = null) {
	const key = runKey(game + ':' + run), n = Math.min(PAY_MAX, num(stars));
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
const SEED_RE = /^(q|path-p[1-8]-)([0-9a-z]{6,12})$/;
/** When a Rainbow Pets match was begun: its seed is made of that moment (main.js quickSetup, pathScreen). */
const seedTime = (seed) => { const m = SEED_RE.exec(String(seed)); return m ? parseInt(m[2], 36) : NaN; };
/**
 * The record of a match against the computer -> { run, stars, change } or { error, status }. Nothing in it is taken on
 * trust: the painter's team is checked against their account, the Rivals against the mode, and every move is played
 * here; a computer painter's move must be the one the computer painter makes (ai.js is the same code, and has no dice
 * but the match's own).
 */
async function rpetsEarn({ body, store, username, now }) {
	const no = (error, status = 400) => ({ error, status });
	const rec = body && body.recipe, mode = body && body.mode === 'path' ? 'path' : 'quick';
	if (!rec || typeof rec !== 'object' || !rec.setup || !Array.isArray(rec.actions) || rec.actions.length > 6000) return no('that is not a match');
	let size = 0; try { size = JSON.stringify(rec).length; } catch (e) { size = 1e9; }
	if (size > 120_000) return no('that match is too long to check');
	const su = rec.setup, t0 = seedTime(su.seed);
	if (!Number.isFinite(t0) || t0 > now + 5 * 60_000) return no('that match has no start the server knows');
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
	return { run: 'solo:' + setup.seed, stars, change: stage ? (row) => { if (!row.rp.cleared.includes(stage.id)) row.rp.cleared.push(stage.id); } : null };
}

/** The games that are paid here, and how each one's result is checked. (One entry per game, as each is moved over.) */
const GAMES = Object.freeze({ rpets: rpetsEarn });
export const paidHere = (game) => Object.prototype.hasOwnProperty.call(GAMES, game);

export async function handleStarpay(ctx) {
	const { action, body, store, username, json, now } = ctx;
	if (!username) return json({ error: 'sign in to earn stars' }, 401);
	if (action === 'stars-earned') {   // (what the account has earned here, and its Path: for a page that has just signed in)
		const row = cleanRow(await store.get('starpay:' + username), now), wallet = await settle(store, username, now);
		return json({ wallet, stars: balance(wallet), total: row.total, by: row.by, cleared: row.rp.cleared });
	}
	if (action !== 'stars-earn') return json({ error: 'unknown action' }, 400);
	const game = String((body && body.game) || '');
	if (!paidHere(game)) return json({ error: 'that game is not paid here' }, 400);
	const r = await GAMES[game](ctx);
	if (r.error) return json({ error: r.error }, r.status || 400);
	const a = await award(store, username, game, r.run, r.stars, now, r.change);
	if (!a) return json({ error: 'busy: try again' }, 409);
	return json({ paid: a.paid, already: a.already, wallet: a.wallet, stars: balance(a.wallet), cleared: a.row.rp.cleared });
}
