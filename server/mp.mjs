// /api/mp — the account backend (the /login screen + game clients call it).
//
// One POST endpoint, JSON body { action, ...payload }, Bearer token auth.
// The server is authoritative for everything a player could cheat:
// pack contents are rolled here, rewards are granted here, deck saves are
// validated against the owned collection here.
//
// Runtime: Cloudflare Pages Function — functions/api/mp.mjs wraps this and
// serves it at /api/mp. Storage: Cloudflare D1 (the MP_DB binding), one JSON
// row per user in the mp_store table. Secret: set MP_SECRET in the Cloudflare
// environment. The fallback below keeps dev working but is public knowledge —
// tokens are forgeable until MP_SECRET is set.
import { scrypt as scryptCb, randomBytes, createHmac, timingSafeEqual } from 'node:crypto';
import { STARTER_DECKS } from '../battlecards/dungeon.js';
import { STARTING_COLLECTION } from '../battlecards/starter-collection.js';
import { STARTER_DECKS_LIST } from '../battlecards/starter-decks.js';
import { createMatch, submitAction, replaceFainted, sideOf } from '../battlecards/pvpbattle.js';
import POOL from './pool-rarity.json';
import LOADOUTS from './loadout-cards.json'; // { id: { kind:'commander'|'companion', cls } }
import CORR_BANS from './correspondence-bans.json'; // countering is banned in play-by-mail (gen-correspondence-bans.mjs)
import { handleMtpvp, PP as MTPVP } from './micatro_pvp.mjs'; // Micatro Multiplayer (PvP): the lobby + the match referee
import { handleStars } from './stars.mjs';
import { handleBbprefs } from './bbprefs.mjs';
import { handleStarpay, award as starAward } from './starpay.mjs';
import { handleRpcol, ownedPets as rpOwnedPets } from './rpcol.mjs';
import { makeBets, MARK as BET_MARK, poolSummary, maySeePool, marketIdOk } from './bets.mjs'; // spectator bets in stars: the pool, the betting window, settling (its header has the rows) // the star wallet (Pair of Pears earns, Pocket Enhanced earns and spends)
import { BC_DUST, GOLD_PACK_PRICE as GOLD_PACK_PRICE_VALUE } from '../site/values.js';   // the dust a card breaks down for and the gold a pack costs: one place, with their star values
import { handleTrade } from './trade.mjs'; // the site's one trading system (cards, packs, Pokemon, items)
import { handleSell } from './sell.mjs'; // selling a thing for its star value, from the Inventory (Plans/INVENTORY_TRADE_SELL_PLAN.md stage 2)
import { handlePktrade } from './pocket_trade.mjs'; // Pocket Enhanced: card trades and the timed pack inbox
import { ptgaugeClaim } from './ptgauge.mjs'; // Poketactica: the Bonus Gauge's Battlecards packs, once per battle and a few a day
import { handlePkcol, handlePkdust } from './pocket_collection.mjs'; // Pocket Enhanced: a player's card collection, on their account
import { handlePkpvp, tourmates } from './pocket_pvp.mjs';
import { handleRpvp } from './rpets_pvp.mjs';
import { handleShadows } from './shadows.mjs';
import { handlePtpvp } from './ptpvp.mjs';
import { handlePtmap } from './ptmap.mjs'; // Poketactica's map maker: share a made map by code // Poketactica online: 2-4 players, lockstep (the lobby + the action log; the pages play the engine)
import { handlePkprof } from './pocket_profile.mjs';
import { cleanCamp as descentCleanCamp, mergeCamp as descentMergeCamp } from '../descent/js/camp.js'; // Descent's camp (the Codex, adventurers, the digger): merged, never replaced
import { cleanRun as descentCleanRun, decide as descentDecideRun } from '../descent/js/runsave.js';
import { addMarks as flatlandsAddMarks, MARKS as FLATLANDS_MARKS } from '../flatlands/js/marks.js';
import { cleanLocker as b3CleanLocker, lockerEmpty as b3LockerEmpty, lockerView as b3LockerView, post as b3Post, take as b3Take, took as b3Took } from './b3locker.mjs';   // its things on the account (traded, bet, sold)
import { readSave as b333psReadSave, furtherSave as b333psFurther } from '../b333ps/js/day.js';   // b333ps simulator's career, kept on the account
import { cleanWorld as flatlandsCleanWorld, decide as flatlandsDecideWorld } from '../flatlands/js/worldsave.js'; // Descent's run in progress: the further save of one run; another run only replaces it knowingly
import { replay as scoundrelReplay } from '../scoundrel/js/engine.js'; // Scoundrel's pure engine: a board row's replay is re-simulated before it is kept
import { makeRank } from './pocket_rank.mjs';   // Pocket Enhanced: the ranked ladder (a rating, a monthly season, its stars) // Pocket Enhanced online: the lobby + the match referee (the server plays the match)

const SECRET = process.env.MP_SECRET || 'magepunk-dev-secret-set-MP_SECRET';
const TOKEN_DAYS = 30;
const PACK_SIZE = 5;
const DECK_SIZE = 40;               // PvP constructed decks are 40 cards (dungeon decks are separate)
const MAX_COPIES = 2;               // DECK limit: how many copies may go in a deck
const MAX_LEGENDARY_COPIES = 1;
// OWNERSHIP limit — deliberately different from the deck limit. Extra copies
// used to pile up untouched, so a pack full of dupes felt like nothing happened;
// they now sit in the collection until you choose to dust them down to a playset.
// The 999 ceiling only exists so one id can't grow without bound: copies past it
// are dusted on the spot rather than dropped, so a pack is never wasted.
const MAX_OWNED_COPIES = 999;
const DUST_VALUE = BC_DUST;   // what a card breaks down for: { common: 5, uncommon: 10, rare: 20, epic: 100, legendary: 400 }, kept in site/values.js (a card's star value is this x20)
const CRAFT_COST = { common: 40, uncommon: 80, rare: 100, epic: 400, legendary: 1600 };
const playsetCap = rarity => (rarity === 'legendary' ? MAX_LEGENDARY_COPIES : MAX_COPIES);
// The one place NEW copies enter a collection (packs, weekly card). Distinct
// from grantCards() below, which only tops a collection up to a starter deck's
// requirement. Returns dust auto-refunded for anything over the ownership
// ceiling (0 in practice — 999 of one card is a lot).
function addCopies(user, ids) {
	const col = user.collection || (user.collection = {});
	let refunded = 0;
	for (const id of ids) {
		const have = col[id] || 0;
		if (have >= MAX_OWNED_COPIES) {
			refunded += DUST_VALUE[POOL[id]?.[0]] || 0;   // at the ceiling: pay out instead of dropping it
			continue;
		}
		col[id] = have + 1;
	}
	if (refunded) user.dust = (user.dust || 0) + refunded;
	return refunded;
}
const MAX_DECK_SLOTS = 40;          // each player can save up to 40 PvP decks
const REWARD_COOLDOWN_MS = 60_000;
// Gold lives on the ACCOUNT (owner, 2026-11-13; bug:1794534122917). It used to be a counter in the browser only, so a
// fresh sign-in showed an older number. The server decides every amount (the client never sends one, except the
// one-time carry-over of the browser's old counter): a cleared run by its mode (paid with run-reward), a finished
// fight by its result, a finished Arena run by its wins.
const GOLD_CLEAR = { dungeon: 500, heist: 750, tombs: 750, duels: 1000, lorequest: 1000, middleearth: 1000, swordcoast: 1000, finalfantasy: 1000, multiverse: 1000, arena: 1600 };
const GOLD_FIGHT = { win: 100, draw: 50, loss: 25 };
const GOLD_CAP = 9_999_999, GOLD_IMPORT_CAP = 1_000_000;
// Gold buys packs (owner, 2026-11-13: "gold buys packs for a signed in player"). The price is this one
// number, and the owner set it: "a pack should be 150 gold" (2026-11-13).
const GOLD_PACK_PRICE = GOLD_PACK_PRICE_VALUE;   // 150, kept in site/values.js (it also says what a gold is worth in stars)
const addGold = (user, n) => { const before = user.gold || 0; user.gold = Math.min(GOLD_CAP, before + Math.max(0, Math.floor(n) || 0)); return user.gold - before; };  // one run reward a minute tops
const PACK_TIMER_MS = 12 * 60 * 60 * 1000; // a free pack drops every 12 hours
const PACK_INBOX_CAP = 120;         // the special pack inbox holds up to 120 packs

// ---------- input-hardening limits ----------
const MAX_BODY_BYTES = 2_000_000;   // reject an absurd request body outright (413) — a big FFA snapshot is well under this
const INTENT_MAX_BYTES = 4096;      // a relayed guest intent is a tiny action descriptor, not a payload
const REPLAY_MAX_BYTES = 1_500_000; // a shared replay tape (gzipped + base64url) — slim (v2) tapes run ~100-600KB; this leaves headroom for marathon FFA games while staying under MAX_BODY_BYTES
const SPEC_WINDOW_MS = 12_000;      // a spectator seen (polled) within this long is counted as actively watching
const SPEC_CAP = 10;                // max concurrent spectators per GAME (aggregated across a duel's participants)
// MICATRO (/micatro/, the poker roguelike) broadcasts its run like the card runs, but
// the client only publishes when the view CHANGED (+ a ~10s keep-alive), so the row
// counts as live for longer than a card snapshot, and an unchanged keep-alive only
// rewrites the row when it is getting old (write budget, writebudget_test.mjs).
const MICATRO_SNAPSHOT_MAX = 200_000; // one serialized run view — far under MAX_BODY_BYTES
const MICATRO_STALE_MS = 45_000;    // no publish in this long → the run is not watchable
const MICATRO_REFRESH_MS = 20_000;  // an unchanged keep-alive rewrites the state row only past this age
const MICATRO_PRESENCE_MS = 30_000; // ...and the presence row only past this age (ONLINE_MS is 90s)
const SPEC_BEAT_MS = 4_000;         // a micatro spectator's heartbeat row is rewritten at most this often (< SPEC_WINDOW_MS)
// SCOUNDREL's board (run-score mode 'scoundrel'): a run is at most 20 dungeons (max HP 20 -> 1); a death's
// final score is at worst minus every monster in the 44-card deck (2..14, clubs + spades = 208)
const SCOUNDREL_MAX_DUNGEONS = 20, SCOUNDREL_MONSTER_SUM = 208;
// DESCENT's boards (run-score modes 'descent': a full run, and 'descent_tunnel': a run through one of the digger's
// tunnels, which pays half and so ranks apart). A row is the player's best run: { gold, level, won, who }, ranked by
// gold (the score), then a win, then the level reached. Like the other boards this is a standing to climb, not an
// anti-cheat system: the run is not re-simulated here.
const DESCENT_MAX_GOLD = 2_000_000, DESCENT_MAX_LEVEL = 12;
// The solo card games that broadcast a run like Micatro does (publish-<game> / <game>-state): each has its own
// state row '<game>state:<user>' and presence status '<game>:<label>'. (Micatro itself: 'micatrostate:', 'micatro:'.)
const SOLO_LIVE = { scoundrel: 'scoundrelstate:', pears: 'pearsstate:', pokespire: 'pokespirestate:', pocket: 'pocketstate:', pokechess: 'pokechessstate:', poketactica: 'poketacticastate:', rpets: 'rpetsstate:', shadowcircuit: 'shadowcircuitstate:', deepvein: 'deepveinstate:', bubblebop: 'bubblebopstate:', loaded: 'loadedstate:', inkwell: 'inkwellstate:', marblefall: 'marblefallstate:', geekchess: 'geekchessstate:', descent: 'descentstate:', flatlands: 'flatlandsstate:', b333ps: 'b333psstate:' };
/** The SOLO_LIVE game an action names: soloGameOf('publish-pears', 'publish-', '') -> 'pears' (else null). */
function soloGameOf(action, pre, suf) {
	if (typeof action !== 'string' || !action.startsWith(pre) || !action.endsWith(suf)) return null;
	const g = action.slice(pre.length, action.length - suf.length);
	return Object.prototype.hasOwnProperty.call(SOLO_LIVE, g) ? g : null;
}
// A finished SOLO_LIVE run's replay travels as the game's own self-contained URL param (/<game>/?replay=<it>; no
// server row): handed to the run's spectators at the end (publish-<game> {over, replay}) and, for Scoundrel, kept on
// its board rows. Shape-checked and capped per game; a game not listed here sends none. Both are <seed>.<one char per
// action>: Scoundrel's 20-dungeon run is ~1,600 actions, a Pair of Pears harvest ~1,500 (a longer run goes without a link).
const SOLO_REPLAY_RE = {
	scoundrel: /^[A-Za-z0-9_-]{1,24}\.[0-3wbcrd]{1,4000}$/,
	pears: /^[A-Za-z0-9_-]{1,24}\.[A-Za-z0-9_-]{1,6000}$/,
	pokespire: /^[A-Za-z0-9_-]{1,40}\.[a-z]{0,12}\.(?:[0-9a-z]{2}){1,4500}$/,   // Pokespire: <seed>.<campaign>.<two letters an action> (pokespire/js/record.js)
	shadowcircuit: /^[A-Za-z0-9_-]{1,24}\.[A-Za-z0-9_-]{1,6000}$/,   // Shadow Circuit: <seed>.<actions>
	deepvein: /^[A-Za-z0-9_-]{1,24}\.[A-Za-z0-9_-]{1,6000}$/,   // Deepvein: <seed>.<actions>
	bubblebop: /^[A-Za-z0-9_-]{1,24}\.[A-Za-z0-9_-]{1,6000}$/,   // Bubblebop: <seed>.<actions>
	loaded: /^[A-Za-z0-9_-]{1,24}\.[A-Za-z0-9_-]{1,6000}$/,   // Loaded: <seed>.<actions>
	inkwell: /^[A-Za-z0-9_-]{1,24}\.[A-Za-z0-9_-]{1,6000}$/,   // Inkwell: <seed>.<actions>
	marblefall: /^[A-Za-z0-9_-]{1,24}\.[A-Za-z0-9_-]{1,6000}$/,   // Marblefall: <seed>.<actions> (marblefall/js/save.js)
	geekchess: /^[A-Za-z0-9_-]{1,24}\.[0-3][pgru]?[1-9]?_[A-Za-z0-9-]{0,14000}$/,   // Geek Chess: <seed>.<record> (g: a Gambonanza-like run, r: a Rookery-like one, u: a Usurper-like one) ('|' as '_', '.' as '-': geekchess/js/run.js replayParam)
	// Rainbow Pets: the match's setup and actions, packed (rainbowpets/js/save.js packReplay: base64url JSON)
	rpets: /^[A-Za-z0-9_-]{8,12000}$/,
	descent: /^[A-Za-z0-9_-]{8,14000}$/,   // the seed and the input tape, packed (descent/js/replay.js REPLAY_CAP)
	// PokéChess's capture battles are not seeded, so its replay is a tape of what was shown, uploaded through the
	// generic replay-put: the param is that tape's id (/overworld/pokechess.html?replay=<id>)
	pokechess: /^[a-f0-9]{8,20}$/,
	// Pocket Enhanced hands over its stored match replay's id (pocket-replay-put) the same way
	pocket: /^[a-f0-9]{8,20}$/,
	// Poketactica hands over its battle's recipe tape's id (the generic replay-put, game 'poketactica') the same way
	poketactica: /^[a-f0-9]{8,20}$/,
};
const soloReplayOk = (game, r) => typeof r === 'string' && !!SOLO_REPLAY_RE[game] && SOLO_REPLAY_RE[game].test(r);
// MICATRO custom decks (the deck editor): one row `micatrodecks:<user>` = {rev, decks: [{id, def, updated}]}.
const MICATRO_PROGRESS_BYTES = 4000;      // the Nuzlocke / Monotype record + achievements (a few hundred bytes in practice)
const MICATRO_DECKS_MAX = 30;           // decks per player
const MICATRO_DECK_BYTES = 66_000;      // one serialized deck definition (the client caps a definition at 64 KB)
const MICATRO_DECKS_BYTES = 400_000;    // the whole row
// MICATRO per-joker win (stake) stickers (micatro/js/ui/stickers.js): one durable row per player,
// `micatro_stickers:<user>` = {v:2, wins: {jokerKey: {win, poke, nuz, mono, both}}, rev, updatedAt}, each category the
// highest stake level 1..9 won at (win = any win; poke = a win with Pokermon on; nuz = Nuzlocke; mono = Monotype; both = the two together;
// 9 = Elite, Pokermon's / Nacho's Elite stake: stickers.js MAX_LEVEL).
// The older flat form {jokerKey: level} means {win: level}. A put MERGES (max per key and category), so a stale
// device can never lower or drop a sticker.
// REVOKING a sticker granted by mistake (an admin edit of the row in D1; no client action adds one): the row's
// optional `revoked` = {jokerKey: true | [cats] | {cats: true | [cats], at: ms}} (true = every category). Each put
// keeps it verbatim and strips those keys / categories from the incoming wins (and from the stored ones) before
// merging, and get / put return it, so a device still holding the sticker drops it (stickers.js) instead of pushing
// it back. RE-EARN rule: with `at` (epoch ms), a category the put proves was earned AFTER `at` (its `earned`
// {key: {cat: ms}} time, which recordWin stamps) is accepted again, and the row's `earned` keeps that time so the
// revocation never strips it later; without `at`, the key is blocked until the admin removes the revocation.
// OLD CLIENTS and level 9: a client before the Elite sticker drops a record level it doesn't know (stickers.js levelOf 1..8), so a
// stored 9 would vanish from its view and its own 8 would look "ahead" of the account forever (a push every 1.5 s until the rate
// limit). A current client sends `maxLevel: 9`; to any other, get / put ANSWER with each 9 shown as 8 (Gold) — the row keeps the 9,
// and the old client's 8 never lowers it (max-merge).
const MICATRO_STICKERS_MAX = 5000;        // joker keys per player (vanilla + every mod is well under 2000)
const MICATRO_STICKERS_BYTES = 700_000;   // one serialized `wins` map (5000 64-char keys x 4 categories is ~525 KB)
const MICATRO_STICKER_KEY_RE = /^[A-Za-z0-9_]{1,64}$/;
const MICATRO_STICKER_CATS = ['win', 'poke', 'nuz', 'mono', 'both'];
// MICATRO all-stakes allowance (owner decision 2026-10-20): these accounts have every stake open on every deck, whatever
// their win stickers say (micatro/js/ui/stakeunlocks.js; everyone else unlocks per deck, Balatro's rule). Extra accounts
// can be added with the MICATRO_ALL_STAKES env var (comma-separated). Server-side only: get / put ANSWER `allStakes: true`
// for them; nothing a client sends sets it, and the row never stores it.
const MICATRO_ALL_STAKES = ['kgib', 'jfost711', 'mgibbie'];
const micatroAllStakes = (username) => {
	const extra = (typeof process !== 'undefined' && process.env && process.env.MICATRO_ALL_STAKES) || '';
	const list = [...MICATRO_ALL_STAKES, ...String(extra).split(',')].map(s => s.trim().toLowerCase()).filter(Boolean);
	return !!username && list.includes(String(username).toLowerCase());
};
// MICATRO completed challenges (micatro/js/ui/challengesync.js): one durable row per player,
// `micatro_challenges:<user>` = {v:1, done: {challengeId: first completion time}, rev, updatedAt}. A put MERGES
// (union; the EARLIEST time per id), so a stale or second device can never un-complete a challenge.
const MICATRO_CHALLENGES_MAX = 1000;      // ids per player (Balatro's 20 + every mod's is well under 200)
const MICATRO_CHALLENGE_ID_RE = /^[A-Za-z0-9_.-]{1,64}$/;
// MICATRO in-progress run (micatro/js/ui/runsync.js): ONE active run per player, so it follows them between
// devices. `micatro_run:<user>` = {v:1, rev, run: {id, recipe, updatedAt, device, progress: {ante, round, actions}} | null,
// ended: [{id, actions, outcome, at}] (the last few runs that FINISHED, so a late put can't resurrect them), updatedAt}.
// The run's id is seed + ':' + started (the recipe's own fields). A long won run (~860 actions) is ~25 KB; an
// Endless marathon at the replay cap (20000 actions) ~600 KB.
const MICATRO_RUN_BYTES = 700_000;        // one serialized recipe
const MICATRO_RUN_ENDED = 10;             // finished-run tombstones kept
const MICATRO_RUN_OUTCOMES = ['won', 'lost', 'abandoned', 'replaced'];
const MICATRO_STICKER_LEVEL_MAX = 9;      // 9 = Elite
const stickerLevel = (v) => (Number.isInteger(v) && v >= 1 && v <= MICATRO_STICKER_LEVEL_MAX ? v : 0);
// the `wins` an answer carries: a copy with every level above `max` shown as `max` (an old client's Gold for Elite)
function stickersFor(wins, max) {
	if (max >= MICATRO_STICKER_LEVEL_MAX) return wins;
	const out = {};
	for (const k of Object.keys(wins)) { out[k] = {}; for (const c of Object.keys(wins[k])) out[k][c] = Math.min(wins[k][c], max); }
	return out;
}
// the highest level the asking client knows (a body's `maxLevel`; none = an old client: 8)
const stickerClientMax = (b) => (b && Number.isInteger(b.maxLevel) && b.maxLevel >= MICATRO_STICKER_LEVEL_MAX ? MICATRO_STICKER_LEVEL_MAX : 8);
// one joker's record, either form -> {cat: level}; null when it is not a valid, non-empty record
// (`loose`: skip a bad category instead of refusing the record — for rows already stored)
function stickerRecord(v, loose = false) {
	if (typeof v === 'number') return stickerLevel(v) ? { win: v } : null;
	if (!v || typeof v !== 'object' || Array.isArray(v)) return null;
	const out = {};
	for (const k of Object.keys(v)) {
		if (!MICATRO_STICKER_CATS.includes(k) || !stickerLevel(v[k])) { if (loose) continue; return null; }
		out[k] = v[k];
	}
	return Object.keys(out).length ? out : null;
}
// the row's admin `revoked` field -> {key: {cats: [cat...], at: ms | null}} (null: blocked until removed); junk ignored
function stickerRevocations(rv) {
	const out = Object.create(null);
	if (!rv || typeof rv !== 'object' || Array.isArray(rv)) return out;
	for (const k of Object.keys(rv)) {
		if (!MICATRO_STICKER_KEY_RE.test(k) || k === '__proto__') continue;
		let v = rv[k], at = null;
		if (v && typeof v === 'object' && !Array.isArray(v)) {
			if (Number.isFinite(v.at) && v.at > 0) at = Math.floor(v.at);
			v = 'cats' in v ? v.cats : true;
		}
		const cats = v === true ? MICATRO_STICKER_CATS.slice() : Array.isArray(v) ? MICATRO_STICKER_CATS.filter((c) => v.includes(c)) : [];
		if (cats.length) out[k] = { cats, at };
	}
	return out;
}
// earned times {key: {cat: ms}}, kept only for revoked keys / categories (capped at `cap`, the server's now)
function stickerEarned(m, revs, cap = Infinity) {
	const out = Object.create(null);
	if (!m || typeof m !== 'object' || Array.isArray(m)) return out;
	for (const k of Object.keys(revs)) {
		const r = Object.prototype.hasOwnProperty.call(m, k) ? m[k] : null;
		if (!r || typeof r !== 'object' || Array.isArray(r)) continue;
		for (const c of revs[k].cats) {
			const t = r[c];
			if (Number.isFinite(t) && t > 0) (out[k] || (out[k] = {}))[c] = Math.min(Math.floor(t), cap);
		}
	}
	return out;
}
// was (key, cat) earned after its revocation? (never, when the revocation has no `at`)
const stickerReEarned = (revs, earned, k, c) => revs[k].at != null && ((earned[k] && earned[k][c]) || 0) > revs[k].at;
// drop the revoked keys / categories (not re-earned) from a {key: {cat: level}} map; returns how many were dropped
function stripRevokedStickers(wins, revs, earned) {
	let n = 0;
	for (const k of Object.keys(revs)) {
		const cur = wins[k];
		if (!cur) continue;
		for (const c of revs[k].cats) if (cur[c] && !stickerReEarned(revs, earned, k, c)) { delete cur[c]; n++; }
		if (!Object.keys(cur).length) delete wins[k];
	}
	return n;
}
// MICASURVIVOR (/micasurvivor/, the PokéSurvivor port) cloud save: one row per player,
// `micasurvivor:<user>` = {rev, save, updated_at}. The client keeps a localStorage copy
// (cache/offline) and writes with compare-and-set on `rev`: a stale put gets 409 + the
// stored save, the client MERGES (micasurvivor/js/core/db.js merge(): collections union,
// stats max, coins/tickets by per-device ledger) and retries, so a second device never
// silently overwrites the first.
const MICASURVIVOR_SAVE_MAX = 400_000;  // one serialized save (a full collection with upgrades is ~100-200 KB)
// MICASURVIVOR online co-op (M5 batch 12b; the msurv-* actions). Friends-only lobbies of up to 4,
// WebRTC signalling and a polling relay fallback, all through this table:
//   msurvlobby:<id>          {id, host, open, rev, ts, members:[{name,dex,shiny,ready,seen}], invited:{name:at}, start}
//                            every change is a compare-and-set on `rev` (setIfRev), so joins never clobber
//   msurvinv:<to>:<host>     {id, host, at}: an invite (one row per pair, so two hosts never clobber)
//   msurvsig:<id>:<from>     {ts, to:{name:[[seq, signal]...]}}: one sender's signalling window
//   msurvrelay:<id>:<from>   {ts, to:{name:[[seq, msg]...]}, ack:{name:seq}}: one sender's relay window
// A row is only ever written by its own sender (no read-modify-write races between players); a
// receiver reads the rows of the other members of ITS lobby and keeps the part addressed to it.
const MSURV_MAX = 4;                       // players per lobby (upstream's MAX_PLAYERS)
const MSURV_LOBBY_IDLE_MS = +process.env.MSURV_LOBBY_IDLE_MS || 60_000;   // a waiting lobby whose host stopped polling is closed
const MSURV_RUN_IDLE_MS = 10 * 60_000;     // ...a started one (the host keeps it alive every ~2 min in a run)
const MSURV_MEMBER_IDLE_MS = +process.env.MSURV_MEMBER_IDLE_MS || 45_000; // a waiting guest who stopped polling is dropped
const MSURV_SEEN_BEAT_MS = 15_000;         // a member's `seen` is rewritten at most this often
const MSURV_INVITE_TTL_MS = 3 * 60_000;    // upstream's INVITE_TTL
const MSURV_PRESENCE_MS = 60_000;          // presence from MicaSurvivor is rewritten at most this often (ONLINE_MS is 90s)
const MSURV_SIGNAL_MAX = 24_000;           // one sender's signalling row (SDP offers are ~1-3 KB, a candidate ~250 B)
const MSURV_SIGNAL_WINDOW = 48;            // signals kept per recipient
const MSURV_RELAY_MSG_MAX = 16_000;        // one relayed game message
const MSURV_RELAY_MAX = 64_000;            // one sender's relay row (its unacknowledged window to everyone)
const MSURV_RELAY_WINDOW = 30;             // unacknowledged messages kept per recipient (~10 s at 3 Hz)
const MSURV_RELAY_MIN_MS = +process.env.MSURV_RELAY_MIN_MS || 1000;       // HARD floor between one sender's relay writes (<= 1 write/s: owner, 2026-10-18)
// The relay's daily allowance per HOST (owner, 2026-10-18: "slow relay + time cap"): a UTC minute counts once if any
// relay write happened in one of that host's lobbies during it; past the cap, relay pushes / pulls in the host's
// lobbies are refused (403 {budget:true}) until the next UTC day. Direct (WebRTC) play never touches it.
//   msurvrelaybudget:<host>:<YYYYMMDD>   {rev, used, last}   (compare-and-set on rev; swept after 2 days)
const MSURV_RELAY_DAILY_MIN = 30;
const MSURV_RELAY_STALE_MS = 30_000;       // a relay row this old is ignored (its sender is gone)
// MICASURVIVOR live spectating (M5 batch 12c): friends watch a run read-only, by polling, and it costs ~0 D1
// writes while nobody watches. Rows (every one written only by its owner, at an exact key):
//   msurvlive:<user>          {run, ts, label, mode, dex, group, over, via?}: the "in a run" beacon (via: a 3D co-op guest's
//                             host, whose run its friends are shown). Written when a run
//                             starts / ends / changes mode or group, else only every MSURV_LIVE_BEAT_MS (an
//                             unwatched run: ~0.2 writes a minute). Live while younger than MSURV_LIVE_TTL_MS.
//   msurvstate:<user>         {run, seq, ts, snap, label, mode, over, watchers, watcherNames}: the latest snapshot,
//                             written ONLY while someone watches (<= 1 a second, 1 per 5 s past the daily minutes)
//   msurvspec:<user>:<viewer> a watcher's heartbeat (ms), rewritten at most every SPEC_BEAT_MS; the publisher's
//                             watcher check (publish-micasurvivor with no snapshot, every ~10 s) only READS these
//   msurvspecbudget:<user>:<YYYYMMDD>  {rev, used, last}: watched minutes per publisher per UTC day (a minute
//                             counts once; compare-and-set like the relay budget)
const MSURV_LIVE_BEAT_MS = 5 * 60_000;
const MSURV_LIVE_TTL_MS = 6 * 60_000;
const MSURV_STATE_STALE_MS = 20_000;       // no snapshot in this long -> waiting (the beacon still says live)
const MSURV_STATE_MIN_MS = +process.env.MSURV_STATE_MIN_MS || 900;   // HARD floor between one publisher's snapshot writes
const MSURV_STATE_SLOW_MS = 5000;          // ...past MSURV_SPEC_DAILY_MIN watched minutes today
const MSURV_SPEC_DAILY_MIN = 60;
const MSURV_SNAPSHOT_MAX = 24_000;         // one serialized snapshot (a busy late-game screen is ~4-6 KB)
// MICASURVIVOR run replays (M5 batch 12c): a finished run as delta-encoded snapshots, packed like the Micatro
// replays ('G1.' gzip / 'R1.' raw, base64url). PUBLIC to read by link (micasurvivor-replay-get, above the auth gate).
//   msurvreplay:<8 hex>       {code, meta, by, when}   (30-day GC, like mreplay:)
//   msurvreplays:<user>       {ids:[{id, when}]}: the player's own stored replays, newest first; past
//                             MSURV_REPLAY_PER_USER the oldest is deleted (only if it is the player's own row)
// (No '_' in these prefixes: the store's prefix scans and sweeps use LIKE, where '_' is a wildcard.)
const MSURV_REPLAY_MAX = 1_200_000;        // the packed code (measured: a busy 30-min run, ~65 foes on screen, packs to 679 KB)
const MSURV_REPLAY_UNPACKED = 8_000_000;   // gunzip stops here
const MSURV_REPLAY_FRAMES = 30_000;        // frames in one replay (4 h at 2 a second)
const MSURV_REPLAY3D_PER_USER = 20;        // stored 3D replays per player (their own list: msurvreplays3d:<user>)
const MSURV_REPLAY_PER_USER = 10;          // stored replays per player: a v1 tape, a one-segment v2 tape or a SESSION each
// MICASURVIVOR replay SESSIONS (U4, format v2; micasurvivor/js/mica/replay.js): a long run is cut into segments (each one
// packed tape under MSURV_REPLAY_MAX, starting with a keyframe), uploaded as the run goes by the HOST (or a solo player):
//   msurvsess:<8 hex>         {by, sid, when, upd, idx:[{seg, t0, t1, n, bytes, mk}], players, meta, done, end}: the index
//   msurvseg:<8 hex>:<seg>    {code}: one segment (PUBLIC to read, like a replay)
// The cap is per session (MSURV_SESSION_SEGS segments, ~10 h of run at 5 minutes each), never per run; a session counts
// as ONE of the player's MSURV_REPLAY_PER_USER replays. One uploaded in the background (not shared yet: `bg` in the
// player's list) is the first to go past the cap; Share (micasurvivor-replay-keep, or a put with keep) keeps it.
// A one-segment session shared at the end is stored as a plain msurvreplay:<id> row (its code is v2), as before.
const MSURV_SEG_FRAMES = 4_000;            // frames in one segment (the client closes one at 3000, or after 5 min)
const MSURV_SESSION_SEGS = 120;
const msurvNow = () => (typeof globalThis.__msurvClock === 'function' ? globalThis.__msurvClock() : Date.now());
// the "in a run" beacon of `who` -> the row if live (fresh and not over), else null
async function msurvLiveOf(store, who, now) {
	const b = await store.get('msurvlive:' + who);
	return b && !b.over && now - (+b.ts || 0) < MSURV_LIVE_TTL_MS ? b : null;
}
// who is watching `who`'s MicaSurvivor run right now (a startsWith filter: '_' in a name is a LIKE wildcard)
async function msurvWatchers(store, who, now) {
	const prefix = 'msurvspec:' + who + ':';
	const out = [];
	for (const r of await store.list(prefix)) {
		if (!r.key.startsWith(prefix)) continue;
		if (now - (+r.value || 0) < SPEC_WINDOW_MS) out.push({ name: r.key.slice(prefix.length), t: +r.value || 0 });
		else out.push({ name: r.key.slice(prefix.length), t: +r.value || 0, stale: true });
	}
	return out;
}
// a replay's display meta — ALLOW-LISTED (shown in a public viewer)
function cleanMsurvReplayMeta(m) {
	m = m && typeof m === 'object' && !Array.isArray(m) ? m : {};
	const str = (v, n) => String(v ?? '').replace(/[\u0000-\u001f]/g, '').slice(0, n).trim();
	const int = (v, lo, hi) => Math.max(lo, Math.min(hi, Math.floor(Number(v)) || 0));
	return {
		dex: int(m.dex, 0, 2000), shiny: !!m.shiny, mon: str(m.mon, 32), mode: /^[a-z]{1,12}$/.test(String(m.mode)) || /^exp-[a-z]{1,12}$/.test(String(m.mode)) ? m.mode : 'normal',
		time: int(m.time, 0, 12 * 3600), level: int(m.level, 0, 9999), kills: int(m.kills, 0, 1e8), bosses: int(m.bosses, 0, 1e5),
		dead: !!m.dead, coop: (Array.isArray(m.coop) ? m.coop : []).map(x => str(x, 40)).filter(x => /^[a-z0-9_.-]{1,40}$/.test(x)).slice(0, 4),
		frames: int(m.frames, 0, MSURV_SESSION_SEGS * MSURV_SEG_FRAMES),
		...(m.d3 === true ? { d3: true } : {}),   // (a 3D run's tape, plan 3f: the 2D player cannot play it, and a 2D score cannot carry it)
		// U4: a session's segments and players (absent on a v1 tape)
		...(m.segs != null ? { segs: int(m.segs, 0, MSURV_SESSION_SEGS) } : {}), ...(m.np != null ? { np: int(m.np, 0, 8) } : {}),
		// DLC D0b: an Expedition run's content version + map / difficulty (absent for a base run)
		...(Number.isInteger(m.dv) && m.dv >= 1 && m.dv <= 9999 ? { dv: m.dv, map: /^[a-z]{1,16}$/.test(String(m.map)) ? m.map : '', diff: /^[a-z]{1,16}$/.test(String(m.diff)) ? m.diff : '' } : {}),
	};
}
// MICASURVIVOR leaderboard (run-score mode 'micasurvivor'): best survival time, solo.
const MICASURVIVOR_MAX_TIME = 4 * 3600; // seconds; a longer "run" is refused, not clamped onto the board
// MICASURVIVOR rulesets (DLC D16-D18, owner 2026-10-26: every move fires on its own cooldown, one held item, shared upgrades).
// A run of the new rules ranks on NEW boards from this release; the boards before it stay readable as "Legacy" and keep
// taking an old (cached) client's scores, which played the old rules. Exact keys only, never a prefix scan:
//   base        rules 2 (body.rules, sent by the new client) -> runboard:micasurvivor:r2 (best: runBest['micasurvivor:r2']);
//               no rules (an old client) -> runboard:micasurvivor, as before
//   Expedition  dv >= MSURV_EXP_AF_DV (the server decides from the content version) ->
//               runboard:micasurvivor_expedition:r2:<map>:<diff>[:time|:survival] and msurvseason:<n>:r2:<map>:<diff>;
//               an older dv -> the legacy keys, as before. The League board (no run) is one board for both.
//   reads       run-leaderboard {rules: 2} -> the new boards; without it (an old client, or the "Legacy" view) -> the old ones
//   co-op       a base lobby carries its rules (msurv-lobby-create {rules}); a join with other rules is refused (409)
const MSURV_RULES = 2;
const MSURV_EXP_AF_DV = 15;
const msurvRulesOf = v => (v == null ? 1 : Number.isInteger(v) && v >= 1 && v <= MSURV_RULES ? v : 0);
// MICASURVIVOR EXPEDITION (DLC D0b; micasurvivor/js/systems/expedition.js): new modes with their OWN save and boards.
//   micasurvivorexp:<user>   {rev, save, updated_at}: Expedition progress (League, unlocks, Lab...), never the base row.
//                            save = {v, counters:{name:n}, sets:{name:[id]}}; a put is compare-and-set on rev AND is
//                            merged into the stored save (max per counter, union per set), so nothing goes backwards.
//   runboard:micasurvivor_expedition:<map>:<diff>   one board per map + difficulty (owner decision #8), ranked by
//                            score, then time. An Expedition score (it carries expMode / dv / map / diff) is refused
//                            on the base 'micasurvivor' board, and an Expedition board score without them is refused,
//                            like micatro / micatro_modded. The key is built here from allow-listed fields.
const MSURV_EXP_SAVE_MAX = 200_000;
// DLC D19 (the full League, 553 families): a save may carry up to 8,000 counters (= micasurvivor/js/expedition/save.js MAX.counters;
// it was 2,000, and the per-family lg.runs.* / lg.best.* / rs.* alone reach 1,659). The save's size cap above still bounds the row.
const MSURV_EXP_COUNTERS_MAX = 8000;
const MSURV_EXP_MAPS = ['viridian', 'mtmoon', 'cerulean'];
const MSURV_EXP_DIFFS = ['normal', 'hard', 'nightmare'];
const MSURV_EXP_MODE_RE = /^exp-[a-z]{1,12}$/;
// MicaSurvivor Dive V8 (micasurvivor/js/expedition/dive.js): Expedition · Dive's boards
//   runboard:micasurvivor_expedition:dive:<route>          the DEEPEST FLOOR per player (then the faster), top 100
//   runboard:micasurvivor_expedition:dive:weekly:<week>    the Weekly Dive: the same seed, route and modifier for everyone,
//                                                          always from floor 1; <week> = whole weeks since Mon 2026-01-05 UTC
// A floor takes at least MSURV_DIVE_SEC_PER_FLOOR s (the stairs and a whole floor between): a faster claim is refused.
const MSURV_DIVE_ROUTES = ['forest', 'canyon', 'crater', 'reef', 'grotto', 'marsh', 'ruins', 'fungal', 'origin'];
const MSURV_DIVE_SEC_PER_FLOOR = 4, MSURV_DIVE_MAX_FLOOR = 5000;
// 3D co-op (Plans/IMPROVEMENT_PLAN_2026_11.md 3f): a lobby's 3D run goes to boards of its OWN (':co' after ':3d'): a party's
// result is not a solo player's. Every player of the party posts the team's result under their own name, with the party's
// size and the others' names. A score says `coop: <2-4>` (+ `team`); a read says `coop: true`. -> { n, team } | { error }
function msurvCoop(body, scoring) {
	if (body.coop === undefined) return { n: 0, team: [] };
	if (body.d3 !== true) return { error: 'a co-op board is a 3D one (d3: true)' };
	if (!scoring) return body.coop === true || (Number.isInteger(body.coop) && body.coop >= 2 && body.coop <= MSURV_MAX) ? { n: 2, team: [] } : { error: 'coop is true (a read) or the party size' };
	if (!Number.isInteger(body.coop) || body.coop < 2 || body.coop > MSURV_MAX) return { error: 'coop is the party size', min: 2, max: MSURV_MAX };
	const team = [...new Set((Array.isArray(body.team) ? body.team : []).map(x => String(x).toLowerCase()).filter(x => /^[a-z0-9_.-]{1,40}$/.test(x)))].slice(0, body.coop - 1);
	return { n: body.coop, team };
}
const msurvDiveWeek = now => Math.floor((now - Date.UTC(2026, 0, 5)) / 604800000);
const MSURV_EXP_NAME_RE = /^[a-z][a-z0-9_.:-]{0,63}$/;
const MSURV_EXP_ID_RE = /^[A-Za-z0-9_.:-]{1,64}$/;
const msurvExpDvOk = dv => Number.isInteger(dv) && dv >= 1 && dv <= 9999;
// MicaSurvivor U2 (Plans/MICASURVIVOR_UNIFIED_PLAN.md: online co-op for every variant). A lobby of a U2 client carries its co-op
// version `cv` (body.cv on create / join): a join without the same cv is refused (409 "out of date", the old client's own
// message), so an old client never joins a lobby whose run it would play differently. A lobby made without cv (an old host)
// takes anyone, as before. It also carries what the host plays:
//   base lobby   bmode (one of MSURV_BASE_MODES) + opts {mods (allow-listed), type, tstart (a Tower checkpoint), dseed (the
//                host's day: YYYYMMDD)}; the host may change them while the lobby waits (msurv-lobby-update {cfg});
//   Dive lobby   map 'dive:<route>' and opts {start (1, 26, 51...), weekly (the week's number)}; a start floor > 1 needs every
//                member to have reached that stage: members send dst {route: stage} and the start is refused (409
//                "a member has not reached that floor", who) until they have.
// The start ({k:'start'}) copies bmode / opts / cv for everyone.
const MSURV_COOP_V = 2;
const MSURV_BASE_MODES = ['normal', 'daily', 'rush', 'party', 'tower', 'rifts', 'type', 'team'];
const MSURV_MOD_IDS = ['fast', 'horde', 'tank', 'hard', 'frail', 'nohealing'];
const MSURV_TYPE_IDS = ['normal', 'fire', 'water', 'grass', 'electric', 'ice', 'fighting', 'poison', 'ground', 'flying', 'psychic', 'bug', 'rock', 'ghost', 'dragon', 'dark', 'steel', 'fairy'];
const MSURV_TOWER_STARTS = [1, 6, 11, 16, 21, 26];
const msurvCvOf = v => (Number.isInteger(v) && v >= 1 && v <= MSURV_COOP_V ? v : 0);
const msurvDiveStartOk = v => Number.isInteger(v) && (v === 1 || (v > 25 && v <= 10001 && (v - 1) % 25 === 0));
/** A lobby's run config from a body {bmode, opts} (base) or {opts} (a Dive lobby): {bmode?, opts} or {error}. */
function msurvLobbyCfg(c, exp, mode) {
	if (c == null) c = {};
	if (typeof c !== 'object' || Array.isArray(c)) return { error: 'bad lobby config' };
	const o = c.opts && typeof c.opts === 'object' && !Array.isArray(c.opts) ? c.opts : {};
	if (exp) {
		if (mode !== 'exp-dive') return { opts: {} };
		const out = {};
		if (o.weekly != null) { const w = Math.floor(+o.weekly); if (!(w >= 0 && w < 100000)) return { error: 'bad weekly' }; out.weekly = w; out.start = 1; }
		else if (o.start != null) { if (!msurvDiveStartOk(o.start)) return { error: 'bad start floor' }; out.start = o.start; }
		return { opts: out };
	}
	const bmode = c.bmode == null ? 'normal' : c.bmode;
	if (!MSURV_BASE_MODES.includes(bmode)) return { error: 'bad mode' };
	const out = {};
	if (bmode !== 'daily' && bmode !== 'party' && o.mods != null) {
		if (!Array.isArray(o.mods) || o.mods.length > MSURV_MOD_IDS.length) return { error: 'bad mods' };
		out.mods = MSURV_MOD_IDS.filter(id => o.mods.includes(id));
	}
	if (bmode === 'type') out.type = MSURV_TYPE_IDS.includes(o.type) ? o.type : 'fire';
	if (bmode === 'tower') out.tstart = MSURV_TOWER_STARTS.includes(o.tstart) ? o.tstart : 1;
	if (bmode === 'daily') { const d = Math.floor(+o.dseed); if (!(d >= 20200101 && d <= 29991231)) return { error: 'bad daily seed' }; out.dseed = d; }
	return { bmode, opts: out };
}
/** A member's Dive stages {route: stage} (allow-listed routes, sane numbers), or null. */
function msurvDstOf(v) {
	if (!v || typeof v !== 'object' || Array.isArray(v)) return null;
	const out = {};
	for (const r of ['forest', 'canyon', 'crater', 'reef', 'grotto', 'marsh', 'ruins', 'fungal', 'origin']) { const n = Math.floor(+v[r]); if (n > 0 && n <= 100000) out[r] = n; }
	return out;
}
// DLC D9 (micasurvivor/js/expedition/tiers.js, G.ExpTier): the score's parts, time attack and the weekly season.
//   runboard:micasurvivor_expedition:<map>:<diff>        (D0b) best SCORE per player, top 100
//   runboard:micasurvivor_expedition:<map>:<diff>:time   best CLEAR TIME (won runs only), top 100, with the medal
//   msurvseason:<n>:<map>:<diff>                         season n's SCORE board (top 100; a 7-day week from SEASON0,
//                                                        Monday 00:00 UTC). Swept 6 weeks after its last write (GC_TABLE).
//                                                        Its prizes are cosmetic ribbons only, claimed by the client.
// Every read is an exact key (store.get), never a prefix scan.
// A score from dv >= MSURV_EXP_PARTS_DV must carry its parts (kills, time, dmg, zone, bosses, won, catches): the server
// recomputes the score from them (msurvExpScore = G.ExpTier.score) and refuses a mismatch or an implausible part. An older
// client's score (dv 1-7, no parts) is still taken under a generous ceiling. A replay id, if sent, must be one of the
// player's own uploads whose meta matches the run (mode, map, difficulty, time, KOs).
const MSURV_EXP_PARTS_DV = 8;
const MSURV_EXP_SCORE = { KO: 2, SEC: 3, DMG: 200, ZONE: 1500, BOSS: 800, WIN: 6000, CATCH: 400, TIER: 0.5 };   // = G.ExpTier.K.SCORE
const MSURV_EXP_MEDALS = [1620, 1200, 870];   // silver / gold / champion under these seconds on Normal (= G.ExpTier.K.MEDALS)
const MSURV_EXP_MEDAL_TIER = 0.08, MSURV_EXP_SHRINE_S = 180;   // x(1 + 0.08 x tier), + 3 min on a map with a shrine (all three)
const MSURV_EXP_KO_RATE = 15, MSURV_EXP_DMG_RATE = 100_000, MSURV_EXP_MIN_CLEAR = 180, MSURV_EXP_MAX_CATCH = 60;
const MSURV_EXP_SEASON0 = Date.UTC(2026, 9, 12), MSURV_EXP_WEEK = 7 * 86_400_000, MSURV_EXP_SEASONS_BACK = 4;
const msurvExpSeason = now => Math.floor((now - MSURV_EXP_SEASON0) / MSURV_EXP_WEEK) + 1;
/** The Classic score from its parts (study 2.12 + D9's catch term); the SAME expression as G.ExpTier.score. */
function msurvExpScore(p, diff) {
	const S = MSURV_EXP_SCORE, tier = Math.max(0, MSURV_EXP_DIFFS.indexOf(diff));
	return Math.floor((S.KO * p.kills + S.SEC * p.time + p.dmg / S.DMG + S.ZONE * (p.zone - 1) + S.BOSS * p.bosses + (p.won ? S.WIN : 0) + S.CATCH * p.catches) * (1 + S.TIER * tier));
}
// DLC D11 (micasurvivor/js/expedition/survival.js, G.ExpSurv): Expedition · Survival, an endless run with its own board.
//   runboard:micasurvivor_expedition:<map>:<diff>:survival   best SURVIVAL SCORE per player, top 100 (an exact key, like the others)
// A Survival score must carry its parts (kills, dmg, bosses, legends, catches) and a content version >= MSURV_EXP_SURV_DV;
// the server recomputes the score (msurvExpSurvScore = G.ExpSurv.scoreOf) and refuses a mismatch or an implausible part
// (a milestone boss comes every MSURV_EXP_MILE_S seconds, every 3rd a legendary). Its run is never on the season board.
const MSURV_EXP_SURV_DV = 10;
const MSURV_EXP_SURV_SCORE = { KO: 2, SEC: 4, DMG: 200, BOSS: 800, LEGEND: 2000, CATCH: 400, TIER: 0.5 };   // = G.ExpSurv.K.SCORE
const MSURV_EXP_MILE_S = 300, MSURV_EXP_LEGEND_EVERY = 3;
/** The Survival score from its parts (study 2.12, Survival + the catch term, x the tier); the SAME expression as G.ExpSurv.scoreOf. */
function msurvExpSurvScore(p, diff) {
	const S = MSURV_EXP_SURV_SCORE, tier = Math.max(0, MSURV_EXP_DIFFS.indexOf(diff));
	return Math.floor((S.KO * p.kills + S.SEC * p.time + p.dmg / S.DMG + S.BOSS * p.bosses + S.LEGEND * p.legends + S.CATCH * p.catches) * (1 + S.TIER * tier));
}
/** A Survival score's parts -> {parts} or {error} (they are required). */
function msurvExpSurvParts(body, time) {
	const isInt = (v, lo, hi) => Number.isSafeInteger(v) && v >= lo && v <= hi;
	const p = { kills: body.kills, time, dmg: body.dmg, bosses: body.bosses, legends: body.legends, catches: body.catches };
	if (['dmg', 'bosses', 'legends', 'catches'].some(k => body[k] == null)) return { error: 'a Survival score needs its parts' };
	if (!isInt(p.kills, 0, MSURV_EXP_KO_RATE * time + 200)) return { error: 'implausible KOs' };
	if (!isInt(p.dmg, 0, MSURV_EXP_DMG_RATE * Math.max(1, time))) return { error: 'implausible damage' };
	const miles = Math.floor(time / MSURV_EXP_MILE_S);
	if (!isInt(p.bosses, 0, miles)) return { error: 'implausible bosses', max: miles };
	if (!isInt(p.legends, 0, Math.min(p.bosses, Math.floor(miles / MSURV_EXP_LEGEND_EVERY)))) return { error: 'implausible legendaries' };
	if (!isInt(p.catches, 0, MSURV_EXP_MAX_CATCH)) return { error: 'implausible catches' };
	return { parts: p };
}
// DLC D13 (micasurvivor/js/expedition/league.js, G.ExpLeague): the League mode's board, ranked by League members you can play.
//   runboard:micasurvivor_expedition:league   top 100 by members, then legendary members, then who got there first (an exact key)
// The count is the SERVER's, from the merged Expedition save of micasurvivor-exp-save-put (never a number the client sends):
// the 12 free starters + the members caught (league.own) + the ones a challenge made playable before D8's catch (league.met
// and never league.wild), each a League family's first stage of MSURV_EXP_LEAGUE (= js/expedition/league-data.js: 245, D19 every
// family, 553), + (D19) every family with a stage in the base save's collection (micasurvivor:<user>, read by its exact key). It is
// written only when your count (or your legendaries) grows, so most saves write nothing more. Reads: run-leaderboard board 'league'.
const MSURV_EXP_LEAGUE = new Set([1, 4, 7, 10, 13, 16, 19, 21, 23, 27, 29, 32, 37, 41, 43, 46, 48, 50, 52, 54, 56, 58, 60, 63, 66, 69, 72, 74, 77, 79, 81, 83, 84, 86, 88, 90, 92, 95,
	96, 98, 100, 102, 104, 108, 109, 111, 114, 115, 116, 118, 120, 123, 127, 128, 129, 131, 132, 133, 137, 138, 140, 142, 144, 145, 146, 147, 150, 151,
	152, 155, 158, 161, 163, 165, 167, 170, 172, 173, 174, 175, 177, 179, 185, 187, 190, 191, 193, 194, 198, 200, 201, 203, 204, 206, 207, 209, 211, 213,
	214, 215, 216, 218, 220, 222, 223, 225, 226, 227, 228, 231, 234, 235, 236, 238, 239, 240, 241, 243, 244, 245, 246, 249, 250, 251, 252, 255, 258, 261,
	263, 265, 270, 273, 276, 278, 280, 283, 285, 287, 290, 293, 296, 298, 299, 300, 302, 303, 304, 307, 309, 311, 312, 313, 314, 316, 318, 320, 322, 324,
	325, 327, 328, 331, 333, 335, 336, 337, 338, 339, 341, 343, 345, 347, 349, 351, 352, 353, 355, 357, 359, 360, 361, 363, 366, 369, 370, 371, 374, 377,
	378, 379, 380, 381, 382, 383, 384, 385, 386, 387, 390, 393, 396, 399, 401, 403, 406, 408, 410, 412, 415, 417, 418, 420, 422, 424, 425, 427, 431, 433,
	434, 436, 438, 439, 440, 441, 442, 443, 446, 447, 449, 451, 453, 455, 456, 458, 459, 463, 465, 469, 476, 479, 480, 481, 482, 483, 484, 485, 486, 487,
	488, 489, 490, 491, 492, 493, 494, 495, 498, 501, 504, 506, 509, 511, 513, 515, 517, 519, 522, 524, 527, 529, 531, 532, 535, 538, 539, 540, 543, 546,
	548, 550, 551, 554, 556, 557, 559, 561, 562, 564, 566, 568, 570, 572, 574, 577, 580, 582, 585, 587, 588, 590, 592, 594, 595, 597, 599, 602, 605, 607,
	610, 613, 615, 616, 618, 619, 621, 622, 624, 626, 627, 629, 631, 632, 633, 636, 638, 639, 640, 641, 642, 643, 644, 645, 646, 647, 648, 649, 650, 653,
	656, 659, 661, 664, 667, 669, 672, 674, 676, 677, 679, 682, 684, 686, 688, 690, 692, 694, 696, 698, 701, 702, 703, 704, 707, 708, 710, 712, 714, 716,
	717, 718, 719, 720, 721, 722, 725, 728, 731, 734, 736, 739, 741, 742, 744, 746, 747, 749, 751, 753, 755, 757, 759, 761, 764, 765, 766, 767, 769, 771,
	772, 774, 775, 776, 777, 778, 779, 780, 781, 782, 785, 786, 787, 788, 789, 793, 794, 795, 796, 797, 798, 799, 800, 801, 802, 803, 804, 805, 806, 807,
	808, 810, 813, 816, 819, 821, 824, 827, 829, 831, 833, 835, 837, 840, 843, 845, 846, 848, 850, 852, 853, 854, 856, 859, 868, 869, 870, 871, 872, 874,
	875, 876, 877, 878, 880, 881, 882, 883, 884, 885, 888, 889, 890, 891, 893, 894, 895, 896, 897, 898, 905, 906, 909, 912, 915, 917, 919, 921, 924, 926,
	928, 931, 932, 935, 938, 940, 942, 944, 946, 947, 948, 950, 951, 953, 954, 955, 957, 960, 962, 963, 965, 967, 968, 969, 971, 973, 974, 976, 977, 978,
	984, 985, 986, 987, 988, 989, 990, 991, 992, 993, 994, 995, 996, 999, 1001, 1002, 1003, 1004, 1005, 1006, 1007, 1008, 1009, 1010, 1012, 1014, 1015,
	1016, 1017, 1020, 1021, 1022, 1023, 1024, 1025]);
// (DLC D19: all 27 starter trios free, Gen 1-9: the data's `free` list)
const MSURV_EXP_LEAGUE_FREE = [1, 4, 7, 152, 155, 158, 252, 255, 258, 387, 390, 393, 495, 498, 501, 650, 653, 656, 722, 725, 728, 810, 813, 816, 906, 909, 912];
const MSURV_EXP_LEAGUE_LEG = new Set([144, 145, 146, 150, 151, 243, 244, 245, 249, 250, 251, 377, 378, 379, 380, 381, 382, 383, 384, 385, 386, 480, 481, 482, 483, 484, 485, 486, 487, 488,
	489, 490, 491, 492, 493, 494, 638, 639, 640, 641, 642, 643, 644, 645, 646, 647, 648, 649, 716, 717, 718, 719, 720, 721, 772, 785, 786, 787, 788, 789,
	800, 801, 802, 807, 808, 888, 889, 890, 891, 893, 894, 895, 896, 897, 898, 905, 1001, 1002, 1003, 1004, 1007, 1008, 1014, 1015, 1016, 1017, 1024,
	1025]);
// DLC D19 (owner decision #1: owning ANY stage of a family in the base game unlocks the family in Expedition): every species with a
// pre-evolution -> its family's first stage (= micasurvivor/js/data/families.js G.FAMILY, generated; compared by a test). The base
// save is read from its exact key micasurvivor:<user>; its `owned` (dex -> {at, from}) is the base collection.
const MSURV_EXP_FAMILY = (() => { const m = new Map(); for (const p of '2:1,3:1,5:4,6:4,8:7,9:7,11:10,12:10,14:13,15:13,17:16,18:16,20:19,22:21,24:23,25:172,26:172,28:27,30:29,31:29,33:32,34:32,35:173,36:173,38:37,39:174,40:174,42:41,44:43,45:43,47:46,49:48,51:50,53:52,55:54,57:56,59:58,61:60,62:60,64:63,65:63,67:66,68:66,70:69,71:69,73:72,75:74,76:74,78:77,80:79,82:81,85:84,87:86,89:88,91:90,93:92,94:92,97:96,99:98,101:100,103:102,105:104,106:236,107:236,110:109,112:111,113:440,117:116,119:118,121:120,122:439,124:238,125:239,126:240,130:129,134:133,135:133,136:133,139:138,141:140,143:446,148:147,149:147,153:152,154:152,156:155,157:155,159:158,160:158,162:161,164:163,166:165,168:167,169:41,171:170,176:175,178:177,180:179,181:179,182:43,183:298,184:298,186:60,188:187,189:187,192:191,195:194,196:133,197:133,199:79,202:360,205:204,208:95,210:209,212:123,217:216,219:218,221:220,224:223,229:228,230:116,232:231,233:137,237:236,242:440,247:246,248:246,253:252,254:252,256:255,257:255,259:258,260:258,262:261,264:263,266:265,267:265,268:265,269:265,271:270,272:270,274:273,275:273,277:276,279:278,281:280,282:280,284:283,286:285,288:287,289:287,291:290,292:290,294:293,295:293,297:296,301:300,305:304,306:304,308:307,310:309,315:406,317:316,319:318,321:320,323:322,326:325,329:328,330:328,332:331,334:333,340:339,342:341,344:343,346:345,348:347,350:349,354:353,356:355,358:433,362:361,364:363,365:363,367:366,368:366,372:371,373:371,375:374,376:374,388:387,389:387,391:390,392:390,394:393,395:393,397:396,398:396,400:399,402:401,404:403,405:403,407:406,409:408,411:410,413:412,414:412,416:415,419:418,421:420,423:422,426:425,428:427,429:200,430:198,432:431,435:434,437:436,444:443,445:443,448:447,450:449,452:451,454:453,457:456,460:459,461:215,462:81,464:111,466:239,467:240,468:175,470:133,471:133,472:207,473:220,474:137,475:280,477:355,478:361,496:495,497:495,499:498,500:498,502:501,503:501,505:504,507:506,508:506,510:509,512:511,514:513,516:515,518:517,520:519,521:519,523:522,525:524,526:524,528:527,530:529,533:532,534:532,536:535,537:535,541:540,542:540,544:543,545:543,547:546,549:548,552:551,553:551,555:554,558:557,560:559,563:562,565:564,567:566,569:568,571:570,573:572,575:574,576:574,578:577,579:577,581:580,583:582,584:582,586:585,589:588,591:590,593:592,596:595,598:597,600:599,601:599,603:602,604:602,606:605,608:607,609:607,611:610,612:610,614:613,617:616,620:619,623:622,625:624,628:627,630:629,634:633,635:633,637:636,651:650,652:650,654:653,655:653,657:656,658:656,660:659,662:661,663:661,665:664,666:664,668:667,670:669,671:669,673:672,675:674,678:677,680:679,681:679,683:682,685:684,687:686,689:688,691:690,693:692,695:694,697:696,699:698,700:133,705:704,706:704,709:708,711:710,713:712,715:714,723:722,724:722,726:725,727:725,729:728,730:728,732:731,733:731,735:734,737:736,738:736,740:739,743:742,745:744,748:747,750:749,752:751,754:753,756:755,758:757,760:759,762:761,763:761,768:767,770:769,773:772,783:782,784:782,790:789,791:789,792:789,809:808,811:810,812:810,814:813,815:813,817:816,818:816,820:819,822:821,823:821,825:824,826:824,828:827,830:829,832:831,834:833,836:835,838:837,839:837,841:840,842:840,844:843,847:846,849:848,851:850,855:854,857:856,858:856,860:859,861:859,862:263,863:52,864:222,865:83,866:439,867:562,873:872,879:878,886:885,887:885,892:891,899:234,900:123,901:216,902:550,903:215,904:211,907:906,908:906,910:909,911:909,913:912,914:912,916:915,918:917,920:919,922:921,923:921,925:924,927:926,929:928,930:928,933:932,934:932,936:935,937:935,939:938,941:940,943:942,945:944,949:948,952:951,956:955,958:957,959:957,961:960,964:963,966:965,970:969,972:971,975:974,979:56,980:194,981:203,982:206,983:624,997:996,998:996,1000:999,1011:840,1013:1012,1018:884,1019:840'.split(',')) { const [d, r] = p.split(':'); m.set(+d, +r); } return m; })();
// (MicaSurvivor U3: the 58 regional formes, PokéAPI form ids, are collection entries of their own: forme -> its base line's family root,
//  = micasurvivor/js/data/forms.js + G.FAMILY)
const MSURV_FORM_FAMILY = new Map('10091:19,10092:19,10100:172,10101:27,10102:27,10103:37,10104:37,10105:50,10106:50,10107:52,10108:52,10109:74,10110:74,10111:74,10112:88,10113:88,10114:102,10115:104,10161:52,10162:77,10163:77,10164:79,10165:79,10166:83,10167:109,10168:439,10169:144,10170:145,10171:146,10172:79,10173:222,10174:263,10175:263,10176:554,10177:554,10178:554,10179:562,10180:618,10229:58,10230:58,10231:100,10232:100,10233:155,10234:211,10235:215,10236:501,10237:548,10238:570,10239:570,10240:627,10241:704,10242:704,10243:712,10244:722,10250:128,10251:128,10252:128,10253:194'.split(',').map(p => p.split(':').map(Number)));
// (the playable fakemon, 20000 + their number: each -> its line's first stage, a League member; = micasurvivor/js/data/fakemon.js, printed by
//  tools/micasurvivor/gen_fakemon.mjs --server; compared by overworld/tests/micasurvivor_fakemon_test.mjs)
const MSURV_FAKEMON_FAMILY = new Map('20146:20146,20147:20146,20148:20146,20104:20104,20105:20104,20177:20177,20178:20177,20185:20185,20186:20185,20187:20185,20111:20111,20112:20111,20113:20111,20122:20122,20123:20122,20124:20122,20225:20225,20226:20225,20227:20225,20114:20114,20115:20114,20116:20114,20171:20171,20172:20171,20157:20157,20158:20157,20151:20151,20152:20151,20229:20229,20230:20229,20191:20191,20192:20191,20106:20106,20107:20106,20020:20020,20021:20020,20078:20078,20265:20265,20267:20267,20003:20003,20005:20005,20006:20005,20012:20012,20014:20014,20016:20016,20023:20023,20025:20025,20027:20025,20028:20028,20032:20032,20033:20032,20037:20037,20038:20037,20040:20040,20041:20041,20042:20042,20043:20043,20044:20043,20047:20047,20048:20048,20050:20048,20054:20054,20055:20054,20056:20056,20058:20058,20059:20058,20060:20060,20062:20062,20063:20062,20015:20062,20066:20066,20067:20067,20068:20067,20069:20069,20070:20069,20071:20069,20072:20072,20074:20074,20100:20100,20108:20108,20109:20108,20120:20120,20126:20126,20127:20126,20128:20128,20134:20134,20137:20137,20141:20141,20142:20142,20143:20143,20150:20150,20153:20153,20154:20153,20155:20155,20156:20155,20160:20160,20161:20160,20162:20162,20165:20165,20166:20165,20167:20165,20168:20168,20169:20168,20170:20170,20174:20174,20175:20175,20179:20179,20180:20179,20181:20181,20182:20181,20184:20184,20189:20189,20193:20193,20194:20194,20196:20194,20197:20197,20199:20199,20201:20201,20204:20204,20205:20204,20209:20209,20210:20210,20211:20210,20212:20212,20215:20215,20216:20216,20217:20217,20218:20217,20221:20221,20228:20228,20231:20231,20232:20231,20238:20238,20239:20238,20241:20241,20242:20241,20243:20241,20244:20244,20245:20245,20246:20246,20247:20246,20250:20250,20251:20250,20252:20252,20254:20252,20256:20256,20257:20257,20259:20259,20268:20268,20269:20269,20270:20270,20271:20271,20630:20630'.split(',').map(p => p.split(':').map(Number)));
for (const r of MSURV_FAKEMON_FAMILY.values()) MSURV_EXP_LEAGUE.add(r);
const msurvExpRootOf = d => MSURV_FAKEMON_FAMILY.get(d) || MSURV_FORM_FAMILY.get(d) || MSURV_EXP_FAMILY.get(d) || d;
/** The League members a (clean) Expedition save can play -> {members, legends} (= G.ExpLeague.roster()). baseOwned (DLC D19): the
 *  base save's `owned` object (or null): a family with any stage there is a member you can play. */
/** MicaSurvivor: a dex number a run may carry: a species (1-2000) a regional forme / Mega (PokéAPI's form ids, U3) or a fakemon (20001-20999). */
const msurvDexOk = dex => Number.isInteger(dex) && ((dex >= 1 && dex <= 2000) || (dex >= 10001 && dex <= 10400) || (dex >= 20001 && dex <= 20999));
function msurvExpLeagueCount(save, baseOwned) {
	const sets = (save && save.sets) || {}, wild = new Set(sets['league.wild'] || []), have = new Set(MSURV_EXP_LEAGUE_FREE);
	if (baseOwned && typeof baseOwned === 'object' && !Array.isArray(baseOwned)) for (const k of Object.keys(baseOwned)) {
		const d = +k;
		if (Number.isInteger(d) && ((d >= 1 && d <= 1025) || MSURV_FORM_FAMILY.has(d) || MSURV_FAKEMON_FAMILY.has(d)) && MSURV_EXP_LEAGUE.has(msurvExpRootOf(d))) have.add(msurvExpRootOf(d));
	}
	for (const id of sets['league.own'] || []) if (MSURV_EXP_LEAGUE.has(+id)) have.add(+id);
	for (const id of sets['league.met'] || []) if (MSURV_EXP_LEAGUE.has(+id) && !wild.has(id)) have.add(+id);
	let legends = 0;
	for (const d of have) if (MSURV_EXP_LEAGUE_LEG.has(d)) legends++;
	return { members: have.size, legends };
}
/** A merged Expedition save -> the League board (only when the count grows). -> {better, rank} */
async function msurvExpLeagueBoard(store, username, user, save) {
	const baseRow = await store.get('micasurvivor:' + username);   // (DLC D19: the base collection, an exact key)
	const { members, legends } = msurvExpLeagueCount(save, baseRow && baseRow.save && baseRow.save.owned);
	const KEY = 'runboard:micasurvivor_expedition:league', BEST = 'micasurvivor_expedition:league';
	user.runBest = user.runBest || {};
	const prev = user.runBest[BEST];
	const cmp = (a, b) => (a.members - b.members) || (a.legends - b.legends);
	const run = { members, legends };
	if (members <= MSURV_EXP_LEAGUE_FREE.length || (prev && cmp(run, prev) <= 0)) return { better: false, rank: null };
	const now = Date.now();
	user.runBest[BEST] = { ...run, when: now };
	await store.setJSON(username, user);
	const board = ((await store.get(KEY)) || []).filter(e => e.name !== username);
	board.push({ name: username, ...run, when: now });
	board.sort((a, b) => cmp(b, a) || a.when - b.when);
	const capped = board.slice(0, 100);
	await store.setJSON(KEY, capped);
	return { better: true, rank: (capped.findIndex(e => e.name === username) + 1) || null };
}
/** A clear time's medal: 1 bronze, 2 silver, 3 gold, 4 champion (= G.ExpTier.medalOf). */
function msurvExpMedal(time, diff) {
	const k = 1 + MSURV_EXP_MEDAL_TIER * Math.max(0, MSURV_EXP_DIFFS.indexOf(diff));
	let m = 1;
	MSURV_EXP_MEDALS.forEach((s, i) => { if (time < s * k + MSURV_EXP_SHRINE_S) m = i + 2; });
	return m;
}
/** An Expedition score's parts -> {parts} (null: none sent), or {error}. */
function msurvExpParts(body, time) {
	const keys = ['zone', 'won', 'dmg', 'bosses', 'catches'];
	if (!keys.some(k => body[k] != null)) return { parts: null };
	const isInt = (v, lo, hi) => Number.isSafeInteger(v) && v >= lo && v <= hi;
	const p = { kills: body.kills, time, dmg: body.dmg, zone: body.zone, bosses: body.bosses, won: body.won, catches: body.catches };
	if (!isInt(p.zone, 1, 4)) return { error: 'bad zone' };
	if (typeof p.won !== 'boolean') return { error: 'bad won' };
	if (!isInt(p.kills, 0, MSURV_EXP_KO_RATE * time + 200)) return { error: 'implausible KOs' };
	if (!isInt(p.dmg, 0, MSURV_EXP_DMG_RATE * Math.max(1, time))) return { error: 'implausible damage' };
	if (!isInt(p.bosses, 0, 2 * p.zone + 4)) return { error: 'implausible bosses' };
	if (!isInt(p.catches, 0, MSURV_EXP_MAX_CATCH)) return { error: 'implausible catches' };
	if (p.won && p.zone !== 4) return { error: 'a won run ends at the shrine' };
	if (p.won && time < MSURV_EXP_MIN_CLEAR) return { error: 'implausible clear time', min: MSURV_EXP_MIN_CLEAR };
	return { parts: p };
}
// an Expedition save -> {save} in its canonical form, or {error} (strict: the client's own clean() drops what this refuses)
function cleanMsurvExpSave(s) {
	const isObj = o => !!o && typeof o === 'object' && !Array.isArray(o);
	if (!isObj(s) || !Number.isInteger(s.v) || s.v < 1 || s.v > 1000) return { error: 'not an Expedition save' };
	for (const k of Object.keys(s)) if (!['v', 'counters', 'sets'].includes(k)) return { error: 'unknown field: ' + k.slice(0, 32) };
	const out = { v: s.v, counters: {}, sets: {} };
	if (s.counters != null) {
		if (!isObj(s.counters)) return { error: 'bad counters' };
		const ks = Object.keys(s.counters);
		if (ks.length > MSURV_EXP_COUNTERS_MAX) return { error: 'too many counters', max: MSURV_EXP_COUNTERS_MAX };
		for (const k of ks) {
			const n = s.counters[k];
			if (!MSURV_EXP_NAME_RE.test(k) || !Number.isSafeInteger(n) || n < 0 || n > 1e15) return { error: 'bad counter: ' + k.slice(0, 64) };
			out.counters[k] = n;
		}
	}
	if (s.sets != null) {
		if (!isObj(s.sets)) return { error: 'bad sets' };
		const ks = Object.keys(s.sets);
		if (ks.length > 200) return { error: 'too many sets', max: 200 };
		for (const k of ks) {
			const l = s.sets[k];
			if (!MSURV_EXP_NAME_RE.test(k) || !Array.isArray(l) || l.length > 5000) return { error: 'bad set: ' + k.slice(0, 64) };
			const ids = [];
			for (const x of l) {
				const id = typeof x === 'number' && Number.isSafeInteger(x) ? String(x) : x;
				if (typeof id !== 'string' || !MSURV_EXP_ID_RE.test(id)) return { error: 'bad set entry in ' + k.slice(0, 64) };
				if (!ids.includes(id)) ids.push(id);
			}
			out.sets[k] = ids;
		}
	}
	return { save: out };
}
// a + b, never backwards: the max of each counter, the union of each set (a's order first)
function mergeMsurvExpSave(a, b) {
	const out = { v: Math.max(a.v || 1, b.v || 1), counters: { ...a.counters }, sets: {} };
	for (const [k, n] of Object.entries(b.counters)) out.counters[k] = Math.max(out.counters[k] || 0, n);
	for (const k of new Set([...Object.keys(a.sets), ...Object.keys(b.sets)])) {
		const l = (a.sets[k] || []).slice(), seen = new Set(l);
		for (const id of b.sets[k] || []) if (!seen.has(id)) { seen.add(id); l.push(id); }
		out.sets[k] = l.slice(0, 5000);
	}
	return out;
}
// MICATRO run replays: a FINISHED run's recipe {v, seed, back, stake, mods, modOptions, customDeck?,
// actions} packed like a Battlecards tape ('G1.' gzip / 'R1.' raw, base64url). One row per run,
// `mreplay:<8 hex>` = {code, meta, by, when}; the viewer re-simulates it with the engine. A replay is
// always a whole run — the client never uploads a single round.
const MICATRO_REPLAY_MAX = 300_000;      // the packed code (a long Endless run packs to a few tens of KB)
const MICATRO_REPLAY_UNPACKED = 4_000_000; // gunzip stops here (a zip bomb never inflates further)
const OW_REPLAY_MAX = 400_000, OW_REPLAY_UNPACKED = 3_000_000;   // (a battle's tape, or a journey: a whole play session's, kind 'journey')
const WORLD_SNAPSHOT_MAX = 16_000, WORLD_STALE_MS = 9000;   // overworld live follow: one world snapshot, and how old it may be   // an overworld battle's packed tape, and its unpacked cap
const POCKET_REPLAY_MAX = 200_000, POCKET_REPLAY_UNPACKED = 2_000_000;   // a Pocket Enhanced match's packed recipe, and its unpacked cap
const MICATRO_REPLAY_ACTIONS = 20_000;   // actions in one run
const REPLAY_ID_RE = /^[a-f0-9]{8,20}$/;
// ---------- the account's replay library + kept favourites (owner, 2026-11-19: "one list of my replays in every game") ----------
// Each game that stores a replay on the server appends a small entry to its uploader's own index, `replays:<user>` =
// {ids: [{g, id, label, when}]} (newest first, at most REPLAY_LIB_CAP), so the Watch page and the profile read ONE row
// instead of scanning every game's replays. (MicaSurvivor already keeps its own index, msurvreplays: / msurvreplays3d:,
// and a mail match is found from amlist:, so those are read from there.) A replay still expires on the 30-day sweep
// unless its owner KEEPS it (replay-keep): at most REPLAY_KEEP_MAX, listed in `replaykeep:<user>` (never swept) and marked
// `keep: true` on the replay's own rows, which the sweep of a keepable prefix (GC_TABLE's 'keep') leaves alone.
const REPLAY_LIB_CAP = 200, REPLAY_KEEP_MAX = 20, REPLAY_LIB_TTL_MS = 30 * 24 * 3600_000;
const REPLAY_LIB_GAMES = ['battlecards', 'pokechess', 'poketactica', 'micatro', 'pocket', 'overworld', 'journey', 'micasurvivor', 'micasurvivor3d', 'mail'];
// a library entry's id: a mail match's is its 12 capitals (amatch:), every other game's 8-20 hex
const libIdOk = (g, id) => (g === 'mail' ? /^[A-Z]{12}$/ : REPLAY_ID_RE).test(String(id || ''));
// the row a (non-mail, non-MicaSurvivor-session) library entry's replay lives in
const REPLAY_LIB_PREFIX = { battlecards: 'replay:', pokechess: 'replay:', poketactica: 'replay:', micatro: 'mreplay:', pocket: 'pkreplay:', overworld: 'owreplay:', journey: 'owreplay:', micasurvivor: 'msurvreplay:', micasurvivor3d: 'msurvreplay:' };
const cleanLibLabel = (v) => String(v ?? '').replace(/[\u0000-\u001f<>]/g, '').slice(0, 64).trim();
// append one entry to the uploader's index: guarded on the row as read (two tabs uploading at once never drop an entry)
// THE REPLAY FEED (owner, 2026-11-25: TV mode's "interdimensional" mode "plays replays that are recent from any account
// even if you aren't friends"): the newest replays uploaded by anyone, one row (`feed:replays`), newest first, at most
// REPLAY_FEED_CAP and at most REPLAY_FEED_PER_USER from one account (one busy player does not fill it). It holds what a
// replay's own public link already shows (the game, the id, the label, when) and the uploader's name. A replay swept or
// deleted since is left out when the feed is read (replay-feed). Best effort: a lost race drops nothing but the feed line.
const REPLAY_FEED_KEY = 'feed:replays', REPLAY_FEED_CAP = 80, REPLAY_FEED_PER_USER = 6, REPLAY_FEED_SHOWN = 40;
const REPLAY_FEED_GAMES = ['battlecards', 'pokechess', 'poketactica', 'micatro', 'pocket', 'overworld', 'journey'];
// (the overworld is login-only: its replays are in the feed for players who are logged in, never for a visitor)
const REPLAY_FEED_LOGIN_ONLY = ['overworld', 'journey'];
async function replayFeedAdd(store, username, g, id, label, when) {
	if (!REPLAY_FEED_GAMES.includes(g) || !libIdOk(g, id)) return false;
	for (let i = 0; i < 3; i++) {
		const cur = await store.getWithLength(REPLAY_FEED_KEY);
		const ids = (cur.value && Array.isArray(cur.value.ids) ? cur.value.ids : []).filter((e) => e && !(e.g === g && e.id === id));
		const per = {}, next = [];
		for (const e of [{ g, id, label: cleanLibLabel(label), when, by: username }, ...ids]) { per[e.by] = (per[e.by] || 0) + 1; if (per[e.by] <= REPLAY_FEED_PER_USER) next.push(e); }
		if (await store.setIfLength(REPLAY_FEED_KEY, { ids: next.slice(0, REPLAY_FEED_CAP) }, cur.n)) return true;
	}
	return false;
}
async function replayLibAdd(store, username, g, id, label, when) {
	const KEY = 'replays:' + username;
	for (let i = 0; i < 4; i++) {
		const cur = await store.getWithLength(KEY);
		const ids = (cur.value && Array.isArray(cur.value.ids) ? cur.value.ids : []).filter((e) => e && !(e.g === g && e.id === id));
		const next = { ids: [{ g, id, label: cleanLibLabel(label), when }, ...ids].slice(0, REPLAY_LIB_CAP) };
		if (await store.setIfLength(KEY, next, cur.n)) { await replayFeedAdd(store, username, g, id, label, when); return true; }
	}
	return false;
}
// a packed code -> its text (null on junk or past `max` bytes unpacked)
async function unpackCapped(code, max) {
	let bytes;
	try {
		const b64 = code.slice(3).replace(/-/g, '+').replace(/_/g, '/');
		const bin = atob(b64 + '==='.slice((b64.length + 3) % 4));
		bytes = new Uint8Array(bin.length);
		for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
	} catch { return null; }
	if (code.startsWith('R1.')) return bytes.length > max ? null : new TextDecoder().decode(bytes);
	try {
		const reader = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip')).getReader();
		const chunks = [];
		let n = 0;
		for (;;) {
			const { done, value } = await reader.read();
			if (done) break;
			n += value.length;
			if (n > max) { reader.cancel().catch(() => {}); return null; }
			chunks.push(value);
		}
		const out = new Uint8Array(n);
		let o = 0;
		for (const c of chunks) { out.set(c, o); o += c.length; }
		return new TextDecoder('utf-8', { fatal: true }).decode(out);
	} catch { return null; }
}
// MICATRO mod version pins (micatro/js/mods/pins.js): {modId: pin}, a pin being the mod's version plus
// '+r<contentRev>' ('3.2.1+r1', '1.0 (old-API)'). Size-capped; a malformed entry is dropped (meta) or the
// whole recipe refused (micatro-replay-put's recipe check).
const MICATRO_PIN_MODS = 32;
const MICATRO_MOD_ID_RE = /^[A-Za-z0-9_-]{1,40}$/;
const MICATRO_PIN_RE = /^[A-Za-z0-9 ._+()-]{1,40}$/;
// -> a clean {id: pin} (null when `loose` is false and anything is malformed)
function cleanModVersions(v, loose = true) {
	if (v == null) return {};
	if (typeof v !== 'object' || Array.isArray(v)) return loose ? {} : null;
	const out = {};
	const keys = Object.keys(v);
	if (keys.length > MICATRO_PIN_MODS && !loose) return null;
	for (const k of keys) {
		const p = v[k];
		if (!MICATRO_MOD_ID_RE.test(k) || k === '__proto__' || typeof p !== 'string' || !MICATRO_PIN_RE.test(p)) { if (loose) continue; return null; }
		if (Object.keys(out).length >= MICATRO_PIN_MODS) break;
		out[k] = p;
	}
	return out;
}
// a micatro replay's display meta — ALLOW-LISTED (it is shown in a public viewer)
function cleanReplayMeta(m) {
	m = m && typeof m === 'object' && !Array.isArray(m) ? m : {};
	const str = (v, n) => String(v ?? '').replace(/[\u0000-\u001f]/g, '').slice(0, n).trim();
	const int = (v, lo, hi) => Math.max(lo, Math.min(hi, Math.floor(Number(v)) || 0));
	let score = 0;
	if (typeof m.score === 'number' && Number.isFinite(m.score)) score = Math.max(0, m.score);
	else if (typeof m.score === 'string' && m.score.length <= 48 && /^(\d+(\.\d+)?(e\+?\d+(\.\d+)?(e\+?\d{1,3})?)?|naneinf)$/i.test(m.score.trim())) score = m.score.trim();
	return {
		score, handName: str(m.handName, 32),
		ante: int(m.ante, 0, 100000), round: int(m.round, 0, 1000000),
		won: !!m.won, endless: !!m.endless,
		back: str(m.back, 40), stake: typeof m.stake === 'string' ? str(m.stake, 40) : int(m.stake, 0, 99),
		mods: [...new Set((Array.isArray(m.mods) ? m.mods : []).filter(x => typeof x === 'string' && /^[A-Za-z0-9_-]{1,40}$/.test(x)))].slice(0, 32),
		customDeck: str(m.customDeck, 32), seed: str(m.seed, 16),
		actions: int(m.actions, 0, MICATRO_REPLAY_ACTIONS), finalSeq: int(m.finalSeq, 0, 1e9),
		checksum: str(m.checksum, 64), engineVersion: int(m.engineVersion, 0, 1e6),
		// the mod versions + engine rules rev it was recorded on; pinAssumed: a pre-pin recipe read as the legacy table
		modVersions: cleanModVersions(m.modVersions), engineRev: int(m.engineRev, 0, 1e6),
		...(typeof m.pinAssumed === 'string' && /^[A-Za-z0-9:._-]{1,24}$/.test(m.pinAssumed) ? { pinAssumed: m.pinAssumed } : {}),
		...(m.won && cleanRunBadges(m.badges) && (cleanRunBadges(m.badges).nuz || cleanRunBadges(m.badges).mono) ? { badges: cleanRunBadges(m.badges) } : {}),
		...(m.pvp && typeof m.pvp === 'object' && !Array.isArray(m.pvp) ? { pvp: cleanPvpReplayMeta(m.pvp, str) } : {}),
	};
}
// a Multiplayer match replay's line (the Replays list, the viewer): the opponent, the result, the mode + ruleset, why it ended
function cleanPvpReplayMeta(p, str) {
	const pick = (v, list, d) => (list.includes(v) ? v : d);
	return {
		opp: str(p.opp, 24), result: pick(p.result, ['win', 'lose', 'draw'], 'lose'),
		mode: pick(p.mode, ['attrition', 'showdown', 'survival'], 'attrition'), ruleset: pick(p.ruleset, ['vanilla', 'balanced', 'expanded', 'all'], 'vanilla'),
		why: /^[a-z]{1,16}$/.test(String(p.why || '')) ? String(p.why) : '',
	};
}
// A Multiplayer match's recipe parts (micatro/js/engine/pvp.js pvpRecipeConfig; ui/pvp.js matchInfo): the match config is
// a small flat object of numbers / booleans / short strings; recipe.pvp_match (display only: the opponent's timeline) is
// capped in size and entries. Anything else refuses the whole recipe.
const MICATRO_PVP_MATCH_MAX = 120_000;   // the JSON of recipe.pvp_match
const MICATRO_PVP_TL_MAX = 3000;         // its timeline entries (ui/pvp.js OPP_TL_MAX)
function validPvpRecipe(recipe) {
	const c = recipe.pvp;
	if (c === undefined) return recipe.pvp_match === undefined;
	if (!c || typeof c !== 'object' || Array.isArray(c)) return false;
	const keys = Object.keys(c);
	if (keys.length > 16 || !keys.every(k => /^[A-Za-z]{1,16}$/.test(k) && (typeof c[k] === 'boolean' || (typeof c[k] === 'number' && Number.isFinite(c[k])) || (typeof c[k] === 'string' && c[k].length <= 16)))) return false;
	if (!(Number.isInteger(c.lives) && c.lives >= 1 && c.lives <= 9)) return false;
	const m = recipe.pvp_match;
	if (m === undefined) return true;
	if (!m || typeof m !== 'object' || Array.isArray(m)) return false;
	if (JSON.stringify(m).length > MICATRO_PVP_MATCH_MAX) return false;
	if (m.tl !== undefined && !(Array.isArray(m.tl) && m.tl.length <= MICATRO_PVP_TL_MAX && m.tl.every(e => e && typeof e === 'object' && !Array.isArray(e) && Number.isInteger(e.i) && e.i >= 0))) return false;
	if (m.hist !== undefined && !(Array.isArray(m.hist) && m.hist.length <= 40)) return false;
	return true;
}
// MICATRO Pokermon run badges + the per-account record (Nuzlocke / Monotype; micatro/js/ui/progress.js).
// Client-reported (like scores): only the SHAPE is validated. The 12 Pokermon types, lowercase.
const MICATRO_TYPES = ['grass', 'fire', 'water', 'lightning', 'psychic', 'fighting', 'colorless', 'dark', 'metal', 'fairy', 'dragon', 'earth'];
const MICATRO_ACH_MAX = 64;
/** A run row's badges {nuz?: true, mono?: '<type>'} -> the clean object, or null for a bad shape. */
function cleanRunBadges(b) {
	if (!b || typeof b !== 'object' || Array.isArray(b)) return null;
	for (const k of Object.keys(b)) if (k !== 'nuz' && k !== 'mono') return null;
	const out = {};
	if (b.nuz != null) { if (typeof b.nuz !== 'boolean') return null; if (b.nuz) out.nuz = true; }
	if (b.mono != null && b.mono !== false) { if (typeof b.mono !== 'string' || !MICATRO_TYPES.includes(b.mono)) return null; out.mono = b.mono; }
	return out;
}
// The per-type maps {type: n}: mono (Monotype wins), monoStake (the best stake won as that Monotype), bothMono
// (Nuzlocke + Monotype wins of that type), bothStake (the best stake of those). The *Stake maps hold a level <= 99.
// (monoStake / bothMono / bothStake came later: an older client never sends them, and the merge keeps them.)
const MICATRO_TYPE_MAPS = ['mono', 'monoStake', 'bothMono', 'bothStake'];
const emptyMicatroProgress = () => ({ v: 1, nuz: 0, nuzStake: 0, both: 0, mono: {}, ach: {}, monoStake: {}, bothMono: {}, bothStake: {} });
/** An incoming record -> clean {v, nuz, nuzStake, both, mono, ach: {id: ts}, monoStake, bothMono, bothStake}, or null for a bad shape. */
function cleanMicatroProgress(p) {
	if (!p || typeof p !== 'object' || Array.isArray(p)) return null;
	const count = (v, hi = 1e7) => (v == null ? 0 : Number.isInteger(v) && v >= 0 && v <= hi ? v : NaN);
	const out = emptyMicatroProgress();
	for (const k of ['nuz', 'nuzStake', 'both']) { out[k] = count(p[k], k === 'nuzStake' ? 99 : 1e7); if (Number.isNaN(out[k])) return null; }
	for (const m of MICATRO_TYPE_MAPS) {
		if (p[m] == null) continue;
		if (typeof p[m] !== 'object' || Array.isArray(p[m])) return null;
		for (const [t, n] of Object.entries(p[m])) { const c = count(n, m.endsWith('Stake') ? 99 : 1e7); if (!MICATRO_TYPES.includes(t) || Number.isNaN(c)) return null; if (c) out[m][t] = c; }
	}
	if (p.ach != null) {
		if (typeof p.ach !== 'object' || Array.isArray(p.ach)) return null;
		const ids = Object.keys(p.ach);
		if (ids.length > MICATRO_ACH_MAX) return null;
		for (const id of ids) { const ts = p.ach[id]; if (!/^[a-z0-9_]{1,32}$/.test(id) || !Number.isInteger(ts) || ts <= 0 || ts > 1e13) return null; out.ach[id] = ts; }
	}
	return out;
}
/** a + b, never backwards: counts take the max, types / achievements the union (an achievement keeps its earliest time). */
function mergeMicatroProgress(a, b) {
	const out = emptyMicatroProgress();
	for (const k of ['nuz', 'nuzStake', 'both']) out[k] = Math.max(+a[k] || 0, +b[k] || 0);
	for (const m of MICATRO_TYPE_MAPS) for (const t of MICATRO_TYPES) { const n = Math.max(+(a[m] || {})[t] || 0, +(b[m] || {})[t] || 0); if (n) out[m][t] = n; }
	const ids = [...new Set([...Object.keys(a.ach || {}), ...Object.keys(b.ach || {})])].sort().slice(0, MICATRO_ACH_MAX);
	for (const id of ids) { const x = (a.ach || {})[id], y = (b.ach || {})[id]; out.ach[id] = x && y ? Math.min(x, y) : x || y; }
	return out;
}
/**
 * READ-TIME backfill of the per-type fields for a record from before they existed (nothing stored is rewritten):
 * the player's own saved run replays (`mreplay:<id>`, one per run, meta {won, stake, badges: {nuz?, mono?}} — the same
 * client-reported badges the record itself came from) give, per Monotype type, the best stake won and how many of those
 * wins were also a Nuzlocke. `runs`: [{stake, badges}]. Returns the derived {monoStake, bothMono, bothStake} (a record
 * shape the max-merge folds in), or null when there is nothing to add.
 */
function micatroProgressFromRuns(runs) {
	const out = { monoStake: {}, bothMono: {}, bothStake: {} };
	let any = false;
	for (const r of runs || []) {
		const b = cleanRunBadges(r && r.badges);
		if (!b || !b.mono) continue;
		const lv = Math.min(99, Math.max(1, Math.floor(Number(r.stake)) || 1));
		out.monoStake[b.mono] = Math.max(out.monoStake[b.mono] || 0, lv);
		if (b.nuz) { out.bothMono[b.mono] = (out.bothMono[b.mono] || 0) + 1; out.bothStake[b.mono] = Math.max(out.bothStake[b.mono] || 0, lv); }
		any = true;
	}
	return any ? out : null;
}
/** Does this (merged) record lack per-type data it should have (a Monotype type without a stake, or fewer typed
 *  Nuzlocke + Monotype wins than the total)? Only then does micatro-progress-get look at the replays. */
function micatroProgressNeedsBackfill(p) {
	const placed = Object.values(p.bothMono || {}).reduce((a, n) => a + (+n || 0), 0);
	return (p.both || 0) > placed || Object.keys(p.mono || {}).some((t) => !(p.monoStake || {})[t]);
}
// MICATRO big-number scores (any run past 1e308, sent as text "1.234e450"). The game's scale
// tops out at 9.99e999: an exponent >= 1000 is "naneinf" (-> {naneinf:true}, stored like Infinity).
// -> {text, man, exp} | {naneinf} | null for anything a plain number can hold.
const BIG_SCORE_RE = /^(\d(?:\.\d{1,20})?)e\+?(\d{1,20}(?:\.\d+)?(?:e\+?\d{1,3})?)$/i;
function parseBigScore(s) {
	const m = s.length <= 48 && BIG_SCORE_RE.exec(s);
	if (!m || Number.isFinite(Number(s))) return null;
	const man = Number(m[1]), exp = Number(m[2]);
	if (!(man >= 1 && man < 10) || !(exp >= 308)) return null;
	if (exp >= 1000) return { naneinf: true };
	return { text: s.toLowerCase().replace('e+', 'e'), man, exp };
}
// A board row's sort key: [exponent, mantissa] (big rows store theirs; plain scores derive it).
// A clamped Infinity (score === MAX_VALUE, no big text) is naneinf: past 9.99e999, above every big row.
const scoreKey = (e) => {
	if (e.big && Number.isFinite(e.exp) && Number.isFinite(e.man)) return [e.exp, e.man];
	const s = Number(e.score) || 0;
	if (s <= 0) return [-Infinity, 0];
	if (s >= Number.MAX_VALUE) return [Infinity, 1];
	const x = Math.floor(Math.log10(s));
	return [x, s / Math.pow(10, x)];
};
// > 0 when a outranks b. Two plain rows compare exactly as before (score difference).
function micatroScoreCmp(a, b) {
	if (!a.big && !b.big) return (a.score || 0) - (b.score || 0);
	const [ea, ma] = scoreKey(a), [eb, mb] = scoreKey(b);
	return ea !== eb ? (ea > eb ? 1 : -1) : ma === mb ? 0 : (ma > mb ? 1 : -1);
}
// Approximate per-identity fixed-window rate limits [maxHits, windowMs]. These are
// abuse BRAKES, not precise quotas: the counter read-modify-write isn't atomic (a
// burst can slightly under-count), which is fine. Legit play stays far under them
// — writes/relays are ~1-2/s, matchmaking joins are rare. Authenticated actions
// bucket by username; the two unauthenticated beacons bucket by client IP.
const RATE_LIMITS = {
	'card-act': [120, 10_000], 'card-publish': [120, 10_000], 'publish-cardstate': [120, 10_000],
	'matchmake-join': [30, 60_000], 'chat-post': [40, 10_000], 'challenge': [20, 60_000],
	'replay-put': [20, 60_000],
	'golive-get': [30, 60_000], 'golive-set': [60, 60_000], // go-live alert opt-ins (a toggle per friend) // uploading a shared replay tape — a rare, deliberate action
	'arena-score': [20, 60_000], // submitting a finished Arena run — rare (a run takes minutes)
	'run-score': [20, 60_000], 'duel-result': [10, 60_000], // run boards + Elo reports — one per finished run/duel
	'gold-earn': [20, 60_000], // a finished fight's gold: a fight takes minutes
	'gold-buy-pack': [60, 60_000],
	'craft': [60, 60_000], 'dust-extras': [10, 60_000], // crafting sprees are fine; bulk dusting is rare
	// spectator / duel-guest polls: legit clients poll ~1/s (cardstate) and ~3/s
	// (card-poll, fast during a turn); these ceilings are generous headroom that only
	// trips a runaway/hammering client (the delta already made each poll cheap).
	'cardstate': [40, 10_000], 'card-poll': [80, 10_000],
	// overworld live follow: the player checks for followers every ~10 s and sends ~1/s only while followed; a
	// follower polls ~1/s
	'publish-world': [40, 10_000], 'world-state': [40, 10_000],
	// Micatro: the runner publishes at most ~1/1.2s, spectators poll ~1/s
	'publish-micatro': [120, 10_000], 'micatro-state': [40, 10_000],
	// Scoundrel (/scoundrel/) broadcasts its run through the same handlers (publish-scoundrel / scoundrel-state)
	'publish-scoundrel': [120, 10_000], 'scoundrel-state': [40, 10_000],
	// Pair of Pears (/pairofpears/) the same way (publish-pears / pears-state)
	'publish-pears': [120, 10_000], 'pears-state': [40, 10_000],
	// Pokespire (/pokespire/) the same way (publish-pokespire / pokespire-state)
	'publish-pokespire': [120, 10_000], 'pokespire-state': [40, 10_000],
	'publish-rpets': [120, 10_000], 'rpets-state': [40, 10_000],
	'publish-shadowcircuit': [120, 10_000], 'shadowcircuit-state': [40, 10_000],
	'publish-deepvein': [120, 10_000], 'deepvein-state': [40, 10_000], 'publish-bubblebop': [120, 10_000], 'bubblebop-state': [40, 10_000], 'bubblebop-prefs': [30, 10_000],
	'publish-loaded': [120, 10_000], 'loaded-state': [40, 10_000],
	'publish-inkwell': [120, 10_000], 'inkwell-state': [40, 10_000],
	'publish-marblefall': [120, 10_000], 'marblefall-state': [40, 10_000],
	'publish-geekchess': [120, 10_000], 'geekchess-state': [40, 10_000],
	'publish-descent': [120, 10_000], 'descent-state': [40, 10_000], 'descent-camp-put': [30, 60_000], 'descent-camp-get': [30, 60_000],
	'descent-run-put': [60, 60_000], 'descent-run-get': [30, 60_000], 'descent-run-clear': [30, 60_000],
	'descent-coop-create': [10, 60_000], 'descent-coop-join': [30, 60_000],
	'flatlands-coop-put': [30, 60_000], 'flatlands-coop-get': [240, 60_000],
	// Flatlands (/flatlands/): the milestones an account has been paid stars for
	'flatlands-marks': [30, 60_000], 'publish-flatlands': [120, 10_000], 'flatlands-state': [40, 10_000],
	'flatlands-world-put': [30, 60_000], 'flatlands-world-get': [30, 60_000],
	// b333ps simulator (/b333ps/): a drive shown live, and the career kept on the account
	'publish-b333ps': [120, 10_000], 'b333ps-state': [40, 10_000], 'b333ps-save-put': [30, 60_000], 'b333ps-save-get': [30, 60_000], 'b333ps-locker-take': [30, 60_000],
	// Rainbow Pets online (server/rpets_pvp.mjs): a page syncs ~1/1.5 s while others play; an action is one request
	'shadows-fight': [30, 60_000],   // Shadow Circuit: one per fight (server/shadows.mjs)
	'rpvp-create': [10, 60_000], 'rpvp-join': [20, 60_000], 'rpvp-mine': [30, 60_000], 'rpvp-update': [60, 60_000], 'rpvp-start': [20, 60_000], 'rpvp-sync': [60, 10_000], 'rpvp-act': [80, 10_000], 'rpvp-leave': [20, 60_000],
	// Pocket Enhanced (/pocketenhanced/) broadcasts a match's spectator view the same way (publish-pocket / pocket-state)
	'publish-pocket': [120, 10_000], 'pocket-state': [40, 10_000],
	// spectator bets (server/bets.mjs): the widget looks every few seconds while open; a bet is one request
	'bet-get': [40, 60_000], 'bet-place': [20, 60_000], 'bet-mine': [20, 60_000], 'bet-deposit': [30, 60_000],
	// PokéChess (/overworld/pokechess.html) the same way (publish-pokechess / pokechess-state)
	'publish-pokechess': [120, 10_000], 'pokechess-state': [40, 10_000],
	// Poketactica (/poketactica/) the same way (publish-poketactica / poketactica-state)
	'publish-poketactica': [120, 10_000], 'poketactica-state': [40, 10_000],
	// Poketactica online (server/ptpvp.mjs): a page polls ~1/1.5 s while others play; an action is one request
	'ptpvp-create': [10, 60_000], 'ptpvp-join': [20, 60_000], 'ptpvp-mine': [30, 60_000], 'ptpvp-update': [60, 60_000], 'ptpvp-start': [20, 60_000],
	'ptmap-put': [20, 60_000], 'ptmap-get': [40, 60_000],   // (the map maker's share codes)
	'ptpvp-state': [60, 10_000], 'ptpvp-act': [80, 10_000], 'ptpvp-over': [20, 60_000], 'ptpvp-leave': [20, 60_000], 'ptpvp-record': [30, 60_000], 'ptpvp-rematch': [10, 60_000],
	// Pocket Enhanced online (server/pocket_pvp.mjs): a client syncs ~1/s while waiting on others; an action is one request
	'pkpvp-create': [10, 60_000], 'pkpvp-join': [20, 60_000], 'pkpvp-mine': [30, 60_000], 'pkpvp-update': [60, 60_000], 'pkpvp-start': [20, 60_000],
	'pkdust-craft': [60, 60_000], 'pkdust-break': [60, 60_000], 'pkdust-settle': [40, 60_000],
	'pkcol-get': [40, 60_000], 'pkcol-put': [60, 60_000], 'pkdeck-get': [40, 60_000], 'pkdeck-put': [60, 60_000], 'pksolo-get': [40, 60_000], 'pksolo-put': [60, 60_000], 'ptfig-get': [40, 60_000], 'ptfig-put': [60, 60_000], 'ptgauge-claim': [20, 60_000],
	'pkinbox-get': [40, 60_000], 'pkinbox-claim': [20, 60_000], 'pktrade-mine': [40, 60_000], 'pktrade-offer': [10, 60_000], 'pktrade-look': [30, 60_000], 'pktrade-propose': [10, 60_000], 'pktrade-answer': [20, 60_000], 'pktrade-cancel': [20, 60_000], 'pktrade-withdraw': [20, 60_000],
	'pkpvp-tcreate': [6, 60_000], 'pkpvp-tpool': [30, 60_000], 'pkpvp-tdeck': [30, 60_000], 'pkpvp-tjoin': [20, 60_000], 'pkpvp-tstart': [10, 60_000], 'pkpvp-tget': [40, 60_000], 'pkpvp-tleave': [20, 60_000],   // (tournaments, server/pocket_pvp.mjs)
	'pkprof-set': [20, 60_000], 'pkprof-get': [60, 60_000],   // (Pocket profiles)
	'pkrank-get': [30, 60_000], 'pkpvp-sync': [40, 10_000], 'pkpvp-act': [60, 10_000], 'pkpvp-say': [12, 30_000], 'stars-sync': [60, 60_000], 'stars-earn': [30, 60_000], 'stars-earned': [60, 60_000], 'stars-seed': [30, 60_000], 'rpcol-get': [60, 60_000], 'rpcol-open': [30, 60_000], 'rpcol-sell': [60, 60_000], 'rpcol-fuse': [60, 60_000], 'rpcol-kit': [40, 60_000], 'pkpvp-invite': [12, 60_000], 'pkpvp-invites': [40, 60_000], 'pkpvp-leave': [20, 60_000],
	// Micatro Multiplayer (PvP, server/micatro_pvp.mjs): the client syncs ~1/s in a Nemesis round, ~1/2-3 s elsewhere,
	// and reports a hand / a blind / a ready press on each such move — these brake a runaway client, not play
	'mtpvp-create': [10, 60_000], 'mtpvp-peek': [30, 60_000], 'mtpvp-join': [20, 60_000], 'mtpvp-leave': [20, 60_000],
	'mtpvp-mine': [30, 60_000], 'mtpvp-update': [60, 60_000], 'mtpvp-sync': [40, 10_000], 'mtpvp-ready': [30, 10_000],
	'mtpvp-hand': [40, 10_000], 'mtpvp-blind': [30, 10_000], 'mtpvp-forfeit': [10, 60_000], 'mtpvp-rematch': [20, 60_000], 'mtpvp-timer': [30, 10_000], 'mtpvp-ptimer': [30, 10_000], 'mtpvp-fx': [30, 10_000],
	'micatro-decks-put': [20, 60_000], // saving custom decks (the deck editor) — deliberate edits, never hot
	// win stickers: a load per page boot + a debounced push per won run (and its retries) — never hot
	'micatro-stickers-get': [30, 60_000], 'micatro-stickers-put': [30, 60_000],
	// the Nuzlocke / Monotype record + achievements: read at boot / sign-in, written after a win (merged, never backwards)
	'micatro-progress-get': [30, 60_000], 'micatro-progress-put': [20, 60_000],
	'micatro-refused': [10, 60_000], // the refused-actions log: the client sends at most every 30 s (+ on page hide)
	'micatro-replay-put': [20, 60_000], // a finished run's replay — one (or two: win, then Endless) per run
	'owreplay-put': [30, 60_000],      // an overworld battle's replay — one per battle
	'pocket-replay-put': [20, 60_000],  // a finished Pocket Enhanced match's replay — one per match
	// completed challenges: a load per boot + a push per completed challenge (merged, never backwards)
	'micatro-challenges-get': [30, 60_000], 'micatro-challenges-put': [20, 60_000],
	// the in-progress run: a load per boot / menu; the client pushes at round checkpoints (~1 per 20 s at most) and on hide
	'micatro-run-get': [30, 60_000], 'micatro-run-put': [30, 60_000], 'micatro-run-clear': [20, 60_000],
	// MicaSurvivor cloud save: the client debounces (purchases ~3s, run end, else ~30s) — a brake on floods
	'micasurvivor-save-put': [30, 60_000], 'micasurvivor-save-get': [30, 60_000],
	'micasurvivor-exp-save-put': [30, 60_000], 'micasurvivor-exp-save-get': [30, 60_000], // MicaSurvivor Expedition (DLC D0b)
	// MicaSurvivor online co-op (M5 batch 12b): the lobby polls ~1/2s, signalling ~1/s while a pair
	// connects, the relay fallback ~1/s per player (each push is ALSO hard-floored at
	// MSURV_RELAY_MIN_MS per sender by its own row's timestamp, so isolates can't multiply it)
	'msurv-lobby-create': [10, 60_000], 'msurv-lobby-join': [20, 60_000], 'msurv-lobby-leave': [20, 60_000],
	'msurv-lobby-update': [60, 60_000], 'msurv-lobby-poll': [30, 10_000],
	'msurv-invite': [20, 60_000], 'msurv-invites': [20, 60_000], 'msurv-invite-decline': [20, 60_000],
	'msurv-signal-put': [40, 10_000], 'msurv-signal-poll': [30, 10_000],
	'msurv-relay-push': [15, 10_000], 'msurv-relay-pull': [15, 10_000],
	// MicaSurvivor spectating + replays (M5 batch 12c): a watched run publishes ~1/s (an unwatched one checks for
	// watchers every ~10 s), a watcher polls ~1/s; a replay upload is one per finished run (and its retries)
	'publish-micasurvivor': [30, 10_000], 'micasurvivor-state': [30, 10_000],
	'replay-library': [30, 60_000], 'replay-keep': [30, 60_000],   // the account's replay library (the Watch page, the profile) and keeping one
	'micasurvivor-replay-put': [40, 60_000], 'micasurvivor-replay-list': [20, 60_000], 'micasurvivor-replay-keep': [20, 60_000],
	// async (correspondence) matches: whole turns, not per-action traffic
	'async-create': [10, 60_000], 'async-move': [30, 60_000], 'async-act': [60, 60_000], 'async-tape-put': [30, 60_000],
	'set-email': [10, 60_000], // changing the recovery email is a rare, deliberate action
	// the large-blob writes (ow-save is a 1MB snapshot, run-save ~700KB): legit
	// clients debounce to well under one per second — these brake write floods
	'ow-save': [60, 60_000], 'run-save': [60, 60_000], 'base-save': [20, 60_000],
	'replay-playlist-put': [10, 60_000], // one per finished run — deliberate, never hot
	'save-deck': [30, 60_000], 'open-pack': [60, 60_000],
	'spritelab-verdict': [240, 60_000],
	'creature-request': [20, 60_000], // the owner dropping an image to become a new creature — deliberate, never hot // the owner's Yes / No / Reroll in the Sprite Lab — a review queue goes quickly
	'joker-design-add': [30, 60_000], // the owner filing a joker design from the wiki — deliberate, never hot
};
const HIT_LIMIT = [240, 60_000];    // per-IP analytics beacon
const ERR_LIMIT = [120, 60_000];    // per-IP error beacon
const LOGIN_LIMIT = [30, 60_000];   // per-IP login attempts — humans retry a handful; this stops scrypt-grinding brute force
const LOGIN_REFUSED = 'wrong username or password'; // the ONE login refusal: never says whether the account exists
const LOGIN_DUMMY_SALT = '00000000000000000000000000000000'; // not a secret: an unknown username still costs one scrypt, so timing doesn't tell either
const REG_LIMIT = [20, 3600_000];   // per-IP account creation — a LAN party fits; a squatting flood does not
const RGET_LIMIT = [120, 60_000];   // per-IP public replay fetch
const TGET_LIMIT = [60, 60_000];    // per-IP public tuning fetch (2 per game boot)
const AFETCH_LIMIT = [40, 60_000];  // per-IP public override-image fetch (1 per overridden card per boot)
const ART_OVERRIDE_MAX = 500_000;   // one re-encoded 768px jpeg as a data URL
const ART_OVERRIDE_SLOTS = 20;      // bounded: fold into the repo before saving more
// the owner's joker-design inbox (owner_todo:jokers): field caps (characters) and how many designs it holds before it
// must be applied (500 x ~4 KB stays well under D1's row limit)
const JOKER_DESIGN_MAX = { ability: 2000, notes: 2000, name: 60, rarity: 40, entries: 1000 };
const BUG_TEXT_MAX = 60_000;        // a bug report: up to ~60KB of markdown (testers write long ones)
const BUG_OPEN_MAX = 60;
const CREATURE_IMAGE_MAX = 900_000;   // a creature request's image, as a data URL (the page sends it at 512 px at most: a few hundred KB)            // per reporter, open (un-reviewed) reports
const REPAIR_MAX_BYTES = 600_000;   // one queued save repair (a full save export)
// Micatro's refused-actions log (micatro-refused): entries per send, per day row (the last ones kept), and the row's size
const MICATRO_REFUSED = { batch: 50, entries: 200, bytes: 80_000 };
// One refused-action entry, rebuilt from its known fields (anything else is dropped), each clipped: null = unusable.
function refusedEntry(e, now) {
	if (!e || typeof e !== 'object' || Array.isArray(e)) return null;
	const word = (v, n) => (v == null ? undefined : (String(v).replace(/[^A-Za-z0-9_:.+@,\- ]/g, '').slice(0, n) || undefined));
	const int = (v, lo, hi) => { const x = Number(v); return v == null || v === '' || !Number.isFinite(x) ? undefined : Math.max(lo, Math.min(hi, Math.round(x))); };
	const action = word(e.action, 40);
	const reason = e.reason == null ? '' : String(e.reason).replace(/[\u0000-\u001f\u007f]/g, ' ').slice(0, 120);
	if (!action || !reason) return null;
	const out = {
		ts: int(e.ts, now - 86_400_000, now + 60_000) ?? now, at: now, action, reason,
		runId: word(e.runId, 64), state: word(e.state, 32), stateId: int(e.stateId, -1, 999),
		ante: int(e.ante, -1000, 1e9), round: int(e.round, -1000, 1e9), dollars: int(e.dollars, -1e12, 1e12),
		id: int(e.id, -1, 1e9), card: word(e.card, 64), area: word(e.area, 32),
		hl: int(e.hl, 0, 999), targets: int(e.targets, 0, 999), max: int(e.max, -1, 999), min: int(e.min, -1, 999), modNum: int(e.modNum, -1, 999),
		use: e.use === true ? true : undefined, n: int(e.n, 1, 10_000), ver: word(e.ver, 200),
	};
	for (const k of Object.keys(out)) if (out[k] === undefined) delete out[k];
	return out;
}

// ---------- lazy GC of ephemeral keys ----------
// D1 has no TTL, so these per-match / per-session rows would grow forever. A lazy
// sweep — at most once per GC_INTERVAL_MS, gated by a `gc:last` marker — deletes
// rows whose LAST WRITE (the maintained `updated_at` column) is older than the
// prefix's TTL. Only EPHEMERAL prefixes are listed; durable data (the user record,
// `code:`, `stat:`, `err:`, `aideckpool`, `mm:queue`, `gc:last`) is never swept.
// Every TTL is far longer than a match can live (matches auto-abandon after ~18s
// of no polling; MATCH_MS is 30m), so a live/recent game is never cut. Note
// `cardmatch:` only gets written at creation / on `over` / on rematch, so its
// updated_at can lag a live match by up to its length — hence the generous 12h.
const GC_INTERVAL_MS = 30 * 60_000;
const HR = 3600; // seconds
// A row of a 'keep' prefix whose value says `keep: true` is skipped (a replay its owner kept: replay-keep).
const GC_TABLE = [
	['cardmatchstate:', 1 * HR], ['alive:', 1 * HR], ['cardintent:', 1 * HR], ['mm:matched:', 1 * HR], ['rl:', 1 * HR],
	['cardstate:', 6 * HR], ['micatrostate:', 6 * HR], ['trade:', 6 * HR], ['tradeptr:', 6 * HR], ['xtrade:', 30 * 24 * HR], ['pkinvite:', 1 * HR], ['curmatch:', 6 * HR], ['ready:', 6 * HR], ['challenge:', 6 * HR],
	['cardmatch:', 12 * HR], ['chat:', 12 * HR], ['presence:', 24 * HR],
	['replay:', 30 * 24 * HR, 'keep'], // shared replay tapes expire a month after upload (the owner keeps a local copy)
	['rplaylist:', 30 * 24 * HR], // a run's "super replay" playlist — same life as the tapes it points at
	['refused:', 30 * 24 * HR], // Micatro's refused-actions log (refused:<user>:<YYYYMMDD>) — a testing aid, a month
	['dscoop:', 24 * HR], // a Descent co-op room (dscoop:<CODE>): it lasts a day
	['flcoop:', 24 * HR], // what a Flatlands co-op room holds (flcoop:<CODE>:start, flcoop:<CODE>:c<seat>): as long as the room
	['mreplay:', 30 * 24 * HR, 'keep'], // a Micatro run replay (a whole run's recipe) — a month, like the tapes
	['owreplay:', 30 * 24 * HR, 'keep'], // an overworld battle's replay (its snapshot tape) — a month, the same
	['pkreplay:', 30 * 24 * HR, 'keep'], // a Pocket Enhanced match replay (its recipe) — a month, the same
	['amatch:', 30 * 24 * HR, 'keep'], // an async match untouched for a month is abandoned
	['amtape:', 30 * 24 * HR, 'keep'], // a mail match's replay: its index and one segment per turn — a month, like the other tapes
	['amlist:', 60 * 24 * HR], // per-user async index; self-heals against missing matches on read
	['golivelast:', 24 * HR], // when a player's last go-live alert went out (GOLIVE_GAP_MS is minutes)
	['spec:', 1 * HR], // spectator heartbeats (spec:<runner>:<viewer>) — short-lived
	['worldstate:', 1 * HR], // an overworld player's latest world snapshot for friends following (WORLD_STALE_MS logically)
	// MicaSurvivor online co-op (M5 batch 12b). Every row also has a much shorter LOGICAL life
	// (MSURV_* below: a lobby whose host stopped polling is closed, an invite lasts 3 min, a relay
	// row is ignored after 30 s); these sweeps only reclaim the rows of lobbies nobody closed.
	['msurvsig:', 1 * HR], ['msurvrelay:', 1 * HR], ['msurvinv:', 1 * HR], ['msurvlobby:', 12 * HR],
	['msurvrelaybudget:', 48 * HR], // the relay's daily minutes per host (msurvrelaybudget:<host>:<YYYYMMDD>)
	// MicaSurvivor spectating + replays (M5 batch 12c): the beacon, the snapshot and the heartbeats have far shorter
	// LOGICAL lives (MSURV_LIVE_TTL_MS, MSURV_STATE_STALE_MS, SPEC_WINDOW_MS); these sweeps only reclaim the rows
	['msurvstate:', 1 * HR], ['msurvspec:', 1 * HR], ['msurvlive:', 6 * HR], ['msurvspecbudget:', 48 * HR],
	['msurvreplay:', 30 * 24 * HR, 'keep'], // a MicaSurvivor run replay — a month, like the Micatro ones
	['msurvreplays:', 60 * 24 * HR], // the per-player replay index (self-heals against swept replays on read)
	['replays:', 60 * 24 * HR], // the account's replay library index (replayLibAdd); its entries past 30 days are left out on read
	// (a third 'keep' marks a prefix whose rows a player can KEEP past their sweep: replay-keep sets `keep: true` on the row,
	// and the sweep skips it. replaykeep:<user>, the list of what they kept, is never swept.)
	['msurvsess:', 30 * 24 * HR, 'keep'], ['msurvseg:', 30 * 24 * HR, 'keep'], // U4: a replay session's index and its segments — a month too
	['msurvseason:', 42 * 24 * HR], // MicaSurvivor Expedition weekly season boards (DLC D9): 4 past seasons stay readable
	// Micatro Multiplayer (PvP): a lobby / match, its join code, each player's "my lobby" pointer and each player's own row.
	// Their LOGICAL lives are far shorter (a waiting lobby closes when its host goes quiet, a quiet player forfeits after
	// 120 s); these sweeps only reclaim rows nobody closed
	['mtpvp:', 12 * HR], ['ptpvp:', 12 * HR], ['ptpvpcode:', 12 * HR], ['ptpvpcur:', 12 * HR], ['rpvp:', 12 * HR], ['shadows:', 120 * 24 * HR], ['ghosts:', 120 * 24 * HR], ['rpvpcode:', 12 * HR], ['rpvpcur:', 12 * HR], ['ptmap:', 120 * 24 * HR], ['ptmaph:', 120 * 24 * HR], ['mtpvpcode:', 12 * HR], ['mtpvpcur:', 12 * HR], ['mtpvpp:', 12 * HR],
	// spectator bets (server/bets.mjs): a market settles within minutes of its game's end (or STALE_MS of silence, when
	// any bettor's star sync refunds it); these sweeps only reclaim long-settled rows
	['betm:', 30 * 24 * HR], ['betcur:', 2 * 24 * HR], ['betmine:', 30 * 24 * HR],
	['owbet:', 2 * 24 * HR],   // (the overworld's bet report: written only while watched or bet on)
];

// ---------- authoritative single-player state (durable, server-owned) ----------
// Run progress + overworld (starter/region/position) live under dedicated durable keys (run:<user>,
// ow:<user>) — NOT in GC_TABLE, so never swept — so a logged-in player gets the same, current state on
// any device/browser instead of whatever a possibly-stale localStorage cache holds. Kept off the user
// row so the account blob stays small; each carries `updated_at` for last-write-wins reconciliation.
// every run mode's localStorage key (battlecards/game.js *_KEY); a key missing here
// makes run-save 400 "bad run key", so that mode's run never reaches the server
// (2026-10-04: Sword Coast / Final Fantasy / Multiverse — Remy's FF wins never
// saved). run_keys_test keeps this in step with game.js.
const RUN_KEYS = new Set(['magepunk_dungeon_v1', 'magepunk_heist_v1', 'magepunk_tombs_v1', 'magepunk_duels_v1', 'magepunk_arena_v1', 'magepunk_lorequest_v1', 'magepunk_middleearth_v1', 'magepunk_swordcoast_v1', 'magepunk_finalfantasy_v1', 'magepunk_multiverse_v1']);
const RUN_MAX_BYTES = 700_000; // a run may carry a mid-fight snapshot (both hands/board/deck order)
const RUN_PACKED_MAX = 300_000; // a packed (gzip, base64url) run from the unload hand-off
// The overworld blob now carries the WHOLE canonical save (story flags, badges,
// bag, dex, collected items — not just party/boxes), so the ceiling moved up.
const OW_MAX_BYTES = 1_000_000;
const OW_HISTORY_KEEP = 7; // automatic daily backups retained per user (plus the UNDO slot)

// A ready-made 40-card mage deck so a fresh account can duel without building.
// Deletable like any slot — an account with zero decks can't start a card battle.
const MAGE_STARTER = ['arcane_missiles', 'arcane_missiles', 'mirror_image', 'mirror_image', 'arcane_explosion', 'arcane_explosion', 'frostbolt', 'frostbolt', 'arcane_intellect', 'arcane_intellect', 'fireball', 'fireball', 'flamestrike', 'flamestrike', 'babbling_book', 'babbling_book', 'glacier_racer', 'glacier_racer', 'lab_partner', 'lab_partner', 'mana_wyrm', 'mana_wyrm', 'time_twisted_seer', 'time_twisted_seer', 'wand_thief', 'wand_thief', 'winterspring_whelp', 'winterspring_whelp', 'aqua_archivist', 'aqua_archivist', 'arcanologist', 'arcanologist', 'chill_o_matic', 'chill_o_matic', 'game_master', 'game_master', 'imprisoned_phoenix', 'imprisoned_phoenix', 'magic_dart_frog', 'magic_dart_frog'];
const WARRIOR_STARTER = ['iron_hide', 'iron_hide', 'razorfen_rockstar', 'razorfen_rockstar', 'warbot', 'warbot', 'harbor_scamp', 'harbor_scamp', 'public_defender', 'public_defender', 'quality_assurance', 'quality_assurance', 'redband_wasp', 'redband_wasp', 'fierce_monkey', 'fierce_monkey', 'orgrimmar_aspirant', 'orgrimmar_aspirant', 'rabid_worgen', 'rabid_worgen', 'shield_block', 'shield_block', 'dr_booms_scheme', 'dr_booms_scheme', 'kor_kron_elite', 'kor_kron_elite', 'warsong_outrider', 'warsong_outrider', 'death_revenant', 'death_revenant', 'shieldmaiden', 'shieldmaiden', 'stonemaul_anchorman', 'stonemaul_anchorman', 'ornery_direhorn', 'ornery_direhorn', 'silverfury_stalwart', 'silverfury_stalwart', 'bloodboil_brute', 'bloodboil_brute'];
const HUNTER_STARTER = ['mystery_winner', 'mystery_winner', 'reinforcement_rallier', 'reinforcement_rallier', 'secret_plan', 'secret_plan', 'crackling_razormaw', 'crackling_razormaw', 'dancing_cobra', 'dancing_cobra', 'rapid_fire', 'rapid_fire', 'steamwheedle_sniper', 'steamwheedle_sniper', 'bearshark', 'bearshark', 'carrion_grub', 'carrion_grub', 'cave_hydra', 'cave_hydra', 'conch_s_call', 'conch_s_call', 'marked_shot', 'marked_shot', 'necromechanic', 'necromechanic', 'umbraclaw', 'umbraclaw', 'corpse_widow', 'corpse_widow', 'tundra_rhino', 'tundra_rhino', 'vilebrood_skitterer', 'vilebrood_skitterer', 'pterrorwing_ravager', 'pterrorwing_ravager', 'savannah_highmane', 'savannah_highmane', 'toyrannosaurus', 'toyrannosaurus'];
const newDeckId = () => 'd_' + randomBytes(4).toString('hex');
const mageStarterSlot = () => ({ id: newDeckId(), name: 'Mage Starter', classId: 'mage', cards: [...MAGE_STARTER] });
// the ready-made 40-card PvP starters a fresh account is handed, one per style
const STARTER_SLOT_DEFS = [
	{ name: 'Mage Starter', classId: 'mage', cards: MAGE_STARTER },
	{ name: 'Warrior Starter', classId: 'warrior', cards: WARRIOR_STARTER },
	{ name: 'Hunter Starter', classId: 'hunter', cards: HUNTER_STARTER },
];
// a fresh account is pre-handed all 18 per-class starter-deck templates as saved
// slots (STARTER_DECKS_LIST); every card is in STARTING_COLLECTION, so all are legal.
const starterSlots = () => STARTER_DECKS_LIST.map(d => ({ id: newDeckId(), name: d.name, classId: d.classId, cards: [...d.cards] }));
const grantCards = (collection, ids) => {
	const counts = {};
	for (const id of ids) counts[id] = (counts[id] || 0) + 1;
	for (const [id, n] of Object.entries(counts)) collection[id] = Math.max(collection[id] || 0, n);
};

// Lazy pack accrual: a free pack drops into the special inbox every
// PACK_TIMER_MS, up to PACK_INBOX_CAP. While the inbox is full the timer is
// paused (its base is frozen until you collect). Returns true if it changed.
function accruePacks(user, now) {
	if (user.packInbox == null) user.packInbox = 0;
	if (user.packTimerBase == null) { user.packTimerBase = now; return true; }
	if (user.packInbox >= PACK_INBOX_CAP) return false; // full → paused
	const elapsed = now - user.packTimerBase;
	if (elapsed < PACK_TIMER_MS) return false;
	const add = Math.min(Math.floor(elapsed / PACK_TIMER_MS), PACK_INBOX_CAP - user.packInbox);
	user.packInbox += add;
	user.packTimerBase += add * PACK_TIMER_MS; // keep the partial remainder toward the next one
	return true;
}
// ms until the next inbox pack (null when the inbox is full / paused)
function packEtaMs(user, now) {
	if ((user.packInbox || 0) >= PACK_INBOX_CAP) return null;
	const base = user.packTimerBase || now;
	return Math.max(0, PACK_TIMER_MS - ((now - base) % PACK_TIMER_MS));
}

// ---------- daily quests ----------
// Four fresh quests each UTC day, deterministically seeded per account so a
// refresh never rerolls them. Progress comes from the game reporting the cards
// you play (class / type / cost / keywords) and match wins; claiming a finished
// quest drops its reward packs into the 12h pack inbox.
const DAY_MS = 86_400_000;
const QUEST_COUNT = 4;
const Q_KEYWORDS = { taunt: 'Taunt', rush: 'Rush', lifesteal: 'Lifesteal', deathrattle: 'Deathrattle', battlecry: 'Battlecry', divine_shield: 'Divine Shield', windfury: 'Windfury', poisonous: 'Poisonous', reborn: 'Reborn', stealth: 'Stealth', charge: 'Charge' };
const Q_CLASSES = { mage: 'Mage', warrior: 'Warrior', hunter: 'Hunter', priest: 'Priest', rogue: 'Rogue', druid: 'Druid', paladin: 'Paladin', shaman: 'Shaman', warlock: 'Warlock', death_knight: 'Death Knight', demon_hunter: 'Demon Hunter' };
const hashStr = (s) => { let h = 2166136261 >>> 0; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
const mulberry32 = (a) => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const pickR = (r, arr) => arr[Math.floor(r() * arr.length)];
const Q_GEN = {
	any: (r) => { const n = pickR(r, [15, 20, 25]); return { kind: 'play-any', target: n, reward: 1, label: `Play ${n} cards` }; },
	type: (r) => { const t = r() < 0.5 ? 'creature' : 'spell'; const n = pickR(r, [8, 10, 12]); return { kind: 'play-type', pType: t, target: n, reward: 1, label: `Play ${n} ${t === 'creature' ? 'creatures' : 'spells'}` }; },
	keyword: (r) => { const k = pickR(r, Object.keys(Q_KEYWORDS)); const n = pickR(r, [4, 5, 6]); return { kind: 'play-keyword', kw: k, target: n, reward: 2, label: `Play ${n} ${Q_KEYWORDS[k]} cards` }; },
	klass: (r) => { const c = pickR(r, Object.keys(Q_CLASSES)); const n = pickR(r, [6, 8]); return { kind: 'play-class', cls: c, target: n, reward: 1, label: `Play ${n} ${Q_CLASSES[c]} cards` }; },
	cost: (r) => { const op = pickR(r, ['ge', 'le', 'eq']); const x = op === 'ge' ? pickR(r, [5, 6, 7]) : op === 'le' ? pickR(r, [2, 3]) : pickR(r, [2, 3, 4, 5]); const n = pickR(r, [6, 8]); const lbl = op === 'ge' ? `cost ${x} or more` : op === 'le' ? `cost ${x} or less` : `cost exactly ${x}`; return { kind: 'play-cost', op, x, target: n, reward: 1, label: `Play ${n} cards that ${lbl}` }; },
	win: (r) => { const n = pickR(r, [1, 1, 2]); return { kind: 'win', target: n, reward: 2, label: `Win ${n} ${n === 1 ? 'match' : 'matches'}` }; },
};
function genDailyQuests(username, day) {
	const r = mulberry32(hashStr(username + ':' + day));
	const general = r() < 0.5 ? 'any' : 'type';         // slot 0 is always completable by any deck
	const rest = ['type', 'keyword', 'klass', 'cost', 'win'].filter(n => n !== general);
	for (let i = rest.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [rest[i], rest[j]] = [rest[j], rest[i]]; }
	return [general, ...rest.slice(0, QUEST_COUNT - 1)].map((name, i) => ({ id: `q_${day}_${i}`, ...Q_GEN[name](r), progress: 0, claimed: false }));
}
function ensureDailyQuests(user, username, now) {
	const day = Math.floor(now / DAY_MS);
	if (!user.quests || user.quests.day !== day) { user.quests = { day, list: genDailyQuests(username, day) }; return true; }
	return false;
}
// ---------- daily streak ----------
// A once-per-day reward whose size grows with your consecutive-day streak. Miss
// a day and it resets. Reward packs drop into the 12h pack inbox like quests.
function streakReward(streak) {
	const weekly = Math.min(4, Math.floor((streak - 1) / 7)); // +1 pack for each full week kept
	const milestone = streak > 0 && streak % 7 === 0 ? 3 : 0;  // every 7th day, a bonus
	return 1 + weekly + milestone;
}
function streakInfo(user, now) {
	const day = Math.floor(now / DAY_MS);
	const st = user.streak || { count: 0, lastClaimDay: -1 };
	const claimedToday = st.lastClaimDay === day;
	const continues = st.lastClaimDay === day - 1;            // claiming today keeps the streak alive
	const count = claimedToday || continues ? (st.count || 0) : 0; // 0 = lapsed / never
	const nextCount = claimedToday ? st.count : (continues ? (st.count || 0) + 1 : 1);
	return { count, claimedToday, nextReward: streakReward(nextCount), nextClaimMs: (day + 1) * DAY_MS - now };
}

// ---------- matchmaking ----------
// A live queue pairs two waiting players into a host-authoritative card duel.
// If nobody else is waiting after MM_AI_TIMEOUT_MS you're handed an AI opponent
// instead — it plays a deck from the AI pool, which is seeded with the starter
// decks and grows with real players' decks as they queue (so the bots start on
// the starters but are gradually replaced by real decklists).
const MM_AI_TIMEOUT_MS = 12_000; // wait this long for a human before the AI steps in
const MM_STALE_MS = 8_000;       // a queue entry that hasn't polled in this long is dropped
const AI_POOL_CAP = 200;         // keep the most recent N harvested decks
const deckSig = (d) => (d.classId || '') + ':' + [...(d.deck || [])].sort().join(',');
const titleCase = (s) => String(s || '').replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
const botName = (ai) => `${Q_CLASSES[ai.classId] || titleCase(ai.classId) || 'Rival'} Challenger`;
const starterAiPool = () => STARTER_SLOT_DEFS.map(s => ({ deck: [...s.cards], classId: s.classId, commander: null, companion: null, starter: true }));
async function harvestDeck(store, party) {
	if (!party || !Array.isArray(party.deck) || party.deck.length !== DECK_SIZE || !party.classId) return;
	const pool = (await store.get('aideckpool')) || [];
	const sig = deckSig(party);
	if (pool.some(d => deckSig(d) === sig)) return; // already have this exact deck
	pool.push({ deck: party.deck.map(String), classId: party.classId, commander: party.commander || null, companion: party.companion || null, ts: Date.now() });
	await store.setJSON('aideckpool', pool.slice(-AI_POOL_CAP));
}
async function pickAiDeck(store, myParty) {
	const combined = [...starterAiPool(), ...((await store.get('aideckpool')) || [])];
	const mySig = myParty ? deckSig(myParty) : null;
	const pool = combined.filter(d => deckSig(d) !== mySig); // never mirror the player's own deck
	const from = pool.length ? pool : combined;
	return from[Math.floor(Math.random() * from.length)];
}

function applyQuestEvent(user, ev) {
	if (!user.quests) return false;
	let changed = false;
	for (const q of user.quests.list) {
		if (q.claimed || q.progress >= q.target) continue;
		let hit = false;
		if (ev.kind === 'play') {
			if (q.kind === 'play-any') hit = true;
			else if (q.kind === 'play-type') hit = q.pType === 'creature' ? ev.cardType === 'creature' : (ev.cardType === 'sorcery' || ev.cardType === 'instant');
			else if (q.kind === 'play-keyword') hit = Array.isArray(ev.keywords) && ev.keywords.includes(q.kw);
			else if (q.kind === 'play-class') hit = ev.cardClass === q.cls || String(ev.cardClass || '').split('__').includes(q.cls);
			else if (q.kind === 'play-cost') { const c = ev.cost | 0; hit = q.op === 'ge' ? c >= q.x : q.op === 'le' ? c <= q.x : c === q.x; }
		} else if (ev.kind === 'win' && q.kind === 'win') hit = true;
		if (hit) { q.progress = Math.min(q.target, q.progress + 1); changed = true; }
	}
	return changed;
}

const scrypt = (pw, salt) => new Promise((res, rej) =>
	scryptCb(pw, salt, 32, (e, k) => e ? rej(e) : res(k)));

// ---------- storage (Cloudflare D1) ----------
// CONCURRENCY NOTE. get→setJSON is read-modify-write and NOT atomic, so a key
// written by multiple DIFFERENT users at the same instant can lose an update.
// Audited hot paths:
//  • card-intent queue — FIXED: each intent is its own row (list/deleteKeys below),
//    so concurrent FFA relays never clobber → no lost move (the sharpest case).
//  • rematch join — client self-heals (re-offers if its join was dropped); the
//    lobby is low-frequency (end of game) so this is sufficient.
//  • matchmaking queue (mm:queue) — self-heals: pollers re-write every ~2.5s and an
//    idle/dropped waiter re-joins on its next poll; the deterministic minter avoids
//    double-mint. A lost update only delays a match briefly.
//  • per-user record (collection/packs) — FIXED 2026-11-18 (owner: "guard them all"): every write a request makes to
//    its own account row goes through guardAccount() below: compare-and-set on the row, and when another request
//    wrote it in between, a three-way merge (mergeAccount) instead of an overwrite.
//  • analytics stat:<day> — approximate counters; a lost increment is immaterial.
// ---------- the account row: guarded writes (Plans/STATE_MACHINES.md, "account-row writes") ----------
// A request reads its account once (`user`) and writes it back, often after awaiting other rows. Another request of the
// same player (another tab, a game's background call, a trade or a dust craft, which write the row with their own
// guards) could write it in between, and the plain write undid that. Now the request's writes to its own account row
// are compare-and-set against what it last read or wrote; when the row has moved on, this request's own changes are
// laid over the row as it now is (mergeAccount), so both stand:
//   a counter (dust, gold, packs, the pack inbox, a card's count in the collection, a stat) gets both changes added
//   anything else: a part only one of them changed keeps that change; a part both changed takes this request's
// The merged row is what the handler's `user` then holds, so what it answers is what is stored.
const ACCOUNT_COUNTERS = new Set(['dust', 'gold', 'packs', 'packInbox']);
const isCounter = path => ACCOUNT_COUNTERS.has(path[0]) && path.length === 1 || ((path[0] === 'collection' || path[0] === 'stats') && path.length === 2);
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const plainObj = x => !!x && typeof x === 'object' && !Array.isArray(x);
export function mergeAccount(base, mine, theirs, path = []) {
	if (same(mine, base)) return theirs;
	if (same(theirs, base)) return mine;
	if (typeof mine === 'number' && typeof theirs === 'number' && isCounter(path)) return Math.max(0, theirs + (mine - (typeof base === 'number' ? base : 0)));   // (two spends of the last one never go below 0)
	if (plainObj(mine) && plainObj(theirs)) {
		const b = plainObj(base) ? base : {}, out = {};
		for (const k of new Set([...Object.keys(b), ...Object.keys(mine), ...Object.keys(theirs)])) {
			const inM = k in mine, inT = k in theirs, inB = k in b;
			if (!inM && inB && (!inT || same(theirs[k], b[k]))) continue;   // removed here, untouched there
			if (!inT && inB && same(mine[k], b[k])) continue;               // removed there, untouched here
			const v = mergeAccount(b[k], inM ? mine[k] : undefined, inT ? theirs[k] : undefined, [...path, k]);
			if (v !== undefined) out[k] = v;
		}
		return out;
	}
	return mine;
}
function guardAccount(inner, username, user) {
	let base = JSON.parse(JSON.stringify(user));
	const write = async v => {
		for (let i = 0; i < 8; i++) {
			const raw = await inner.getRaw(username), curv = raw == null ? null : JSON.parse(raw);
			if (!curv) { await inner.setJSON(username, v); base = JSON.parse(JSON.stringify(v)); return; }   // (a row that is gone: as before)
			const next = same(curv, base) ? v : mergeAccount(base, v, curv);
			if (await inner.setIfSame(username, next, raw)) {
				if (next !== v && v && typeof v === 'object') { for (const k of Object.keys(v)) delete v[k]; Object.assign(v, JSON.parse(JSON.stringify(next))); }   // (the handler's object holds what is stored)
				base = JSON.parse(JSON.stringify(next));
				return;
			}
		}
		await inner.setJSON(username, v);   // (eight losses in a row: the old plain write, rather than none)
	};
	// (a guarded writer of its own (a trade, a dust craft) writes the row directly; `base` stays what the handler's `user`
	// was read as, so a later write of `user` lays only the handler's own changes over theirs)
	return { ...inner, setJSON: (k, v) => (k === username && v && typeof v === 'object' ? write(v) : inner.setJSON(k, v)) };
}
function userStore(db) {
	if (!db) throw new Error('MP_DB binding is missing');
	return {
		get: async (k) => {
			const row = await db.prepare('SELECT value FROM mp_store WHERE key = ?').bind(k).first();
			return row ? JSON.parse(row.value) : null;
		},
		setJSON: async (k, v) => {
			if (v === null) {
				await db.prepare('DELETE FROM mp_store WHERE key = ?').bind(k).run();
				return;
			}
			await db.prepare(
				'INSERT INTO mp_store (key, value, updated_at) VALUES (?, ?, unixepoch()) ' +
				'ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at'
			).bind(k, JSON.stringify(v)).run();
		},
		// The overworld save's revision guard, made ATOMIC: write `v` only if the
		// stored blob's revision is not higher than `rev`, in ONE statement. A read
		// (get) then a write (setJSON) let two in-flight saves interleave — during a
		// network stall the client gives up on requests the server is still running,
		// and an OLDER save could pass its check before a newer one landed and then
		// write over it (2026-10-08: Instinct's local 37004 acked while the server
		// held 36998). Returns true when the row was written.
		// Compare-and-set on a row's top-level `rev` in ONE statement: writes `v` only when
		// the stored row's rev equals `expect` (expect 0 = the row must not exist yet, or
		// carry no rev). Returns true when the row was written. (MicaSurvivor saves.)
		setIfRev: async (k, v, expect) => {
			const r = await db.prepare(
				'INSERT INTO mp_store (key, value, updated_at) VALUES (?, ?, unixepoch()) ' +
				'ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at ' +
				"WHERE COALESCE(CAST(json_extract(mp_store.value, '$.rev') AS INTEGER), 0) = ?"
			).bind(k, JSON.stringify(v), expect).run();
			const changes = r && r.meta ? r.meta.changes : r && r.changes;
			return Number(changes) > 0;
		},
		setOwIfNotNewer: async (k, v, rev) => {
			const r = await db.prepare(
				'INSERT INTO mp_store (key, value, updated_at) VALUES (?, ?, unixepoch()) ' +
				'ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at ' +
				"WHERE COALESCE(CAST(json_extract(mp_store.value, '$.ow.magepunk_ow_rev') AS INTEGER), 0) <= ?"
			).bind(k, JSON.stringify(v), rev).run();
			const changes = r && r.meta ? r.meta.changes : r && r.changes;
			return Number(changes) > 0;
		},
		// One run mode's entry in the per-user run doc, written ATOMICALLY (json_set in
		// one statement, never read-then-write). The doc holds every mode, and the
		// client fires saves and its end-of-run clear without waiting on each other:
		// with a read and a separate write, a save that read the doc before the clear
		// then wrote the finished run back over it, and the next boot resumed (or
		// rebuilt) a fight from a run that had already ended (Muse's Final Fantasy
		// runs, 2026-10: 36 fights played past a third loss). Refused, as one guard:
		// a run its client has ENDED (the `ended` marker run-clear leaves), an older
		// revision of the stored run, and an OLDER, DIFFERENT run over a newer active one
		// (by the runs' own updatedAt stamps): a browser that came back with a stale
		// profile (and missed the boot reconciliation) used to overwrite the server's newer
		// run with its old one -- instinctgauntlet, 2026-11-05: a day-old Lukka run replaced
		// the Ob Nixilis run being played. A run started after the stored one (a new run
		// after an abandon whose clear was lost) still saves. Returns true when written.
		setRunEntry: async (k, mode, entry, runId, rev, updatedAt = 0) => {
			const p = '$.' + mode;
			const r = await db.prepare(
				'INSERT INTO mp_store (key, value, updated_at) VALUES (?, json_object(?, json(?)), unixepoch()) ' +
				'ON CONFLICT(key) DO UPDATE SET value = json_set(mp_store.value, ?, json(?)), updated_at = unixepoch() ' +
				'WHERE ? IS NULL OR (COALESCE(json_extract(mp_store.value, ?), \'\') <> ? ' +
				'AND NOT (COALESCE(json_extract(mp_store.value, ?), \'\') = ? AND COALESCE(json_extract(mp_store.value, ?), 0) > ?) ' +
				'AND NOT (COALESCE(json_extract(mp_store.value, ?), ?) <> ? AND COALESCE(json_extract(mp_store.value, ?), 0) > ?))'
			).bind(k, mode, entry, p, entry, runId, p + '.ended', runId, p + '.run.runId', runId, p + '.run.rev', rev,
				p + '.run.runId', runId, runId, p + '.run.updatedAt', updatedAt).run();
			const changes = r && r.meta ? r.meta.changes : r && r.changes;
			return Number(changes) > 0;
		},
		// End one run: its entry becomes an `ended` marker naming the run, in one
		// statement — unless the stored entry is a DIFFERENT run (a newer one started
		// elsewhere), which an old run's clear must not touch.
		endRunEntry: async (k, mode, runId) => {
			const p = '$.' + mode;
			const marker = JSON.stringify({ ended: runId, updated_at: Date.now() });
			await db.prepare(
				'INSERT INTO mp_store (key, value, updated_at) VALUES (?, json_object(?, json(?)), unixepoch()) ' +
				'ON CONFLICT(key) DO UPDATE SET value = json_set(mp_store.value, ?, json(?)), updated_at = unixepoch() ' +
				'WHERE COALESCE(json_extract(mp_store.value, ?), ?) = ?'
			).bind(k, mode, marker, p, marker, p + '.run.runId', runId, runId).run();
		},
		delete: async (k) => {
			await db.prepare('DELETE FROM mp_store WHERE key = ?').bind(k).run();
		},
		// A row and its SQL length(value) — the guard setIfLength compares against ({value: null, n: null} when absent).
		getWithLength: async (k) => {
			// (n: the row's exact text, so setIfLength below lands only on the row exactly as read. It was its LENGTH, and
			// two writes of the same length (100 gold to 200) passed for none: Plans/STATE_MACHINES.md, 2026-11-18)
			const row = await db.prepare('SELECT value FROM mp_store WHERE key = ?').bind(k).first();
			return row ? { value: JSON.parse(row.value), n: String(row.value) } : { value: null, n: null };
		},
		// Write `v` (null = delete) only if the row is still exactly as read: its length(value) is still `n` (n null = the row
		// must not exist yet). ONE statement, so two writers that read the same row can't both land — the loser sees false,
		// re-reads and retries (the owner joker-design inbox: an append never clobbers another append or a clear).
		// The row exactly as stored (its text), and a write that lands only if the row is still exactly that text: the
		// account guard (guardAccount). A length is not enough there: 100 gold becoming 200 leaves the length unchanged.
		getRaw: async (k) => { const row = await db.prepare('SELECT value FROM mp_store WHERE key = ?').bind(k).first(); return row ? String(row.value) : null; },
		setIfSame: async (k, v, raw) => {
			// (an upsert whose update only lands while the stored text is still `raw`; the key binds first, as in every write here)
			const r = await db.prepare('INSERT INTO mp_store (key, value, updated_at) VALUES (?, ?, unixepoch()) ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at WHERE mp_store.value = ?').bind(k, JSON.stringify(v), raw).run();
			const changes = r && r.meta ? r.meta.changes : r && r.changes;
			return Number(changes) > 0;
		},
		setIfLength: async (k, v, n) => {
			let r;
			if (n == null) {
				r = await db.prepare('INSERT INTO mp_store (key, value, updated_at) VALUES (?, ?, unixepoch()) ON CONFLICT(key) DO NOTHING')
					.bind(k, JSON.stringify(v)).run();
			} else if (v === null) {
				r = await db.prepare(typeof n === 'string' ? 'DELETE FROM mp_store WHERE key = ? AND value = ?' : 'DELETE FROM mp_store WHERE key = ? AND length(value) = ?').bind(k, n).run();
			} else {
				r = await db.prepare(typeof n === 'string' ? 'UPDATE mp_store SET value = ?, updated_at = unixepoch() WHERE key = ? AND value = ?' : 'UPDATE mp_store SET value = ?, updated_at = unixepoch() WHERE key = ? AND length(value) = ?')
					.bind(JSON.stringify(v), k, n).run();
			}
			const changes = r && r.meta ? r.meta.changes : r && r.changes;
			return Number(changes) > 0;
		},
		// A player's won Micatro run replays that carry badges: [{stake, badges}] (the per-type record backfill,
		// micatro-progress-get). A key-range scan of mreplay: rows (30-day GC), only the two small fields read out.
		micatroReplayBadges: async (username) => {
			const res = await db.prepare(
				"SELECT json_extract(value, '$.meta.stake') AS stake, json_extract(value, '$.meta.badges') AS badges FROM mp_store " +
				"WHERE key >= 'mreplay:' AND key < 'mreplay;' AND json_extract(value, '$.by') = ? AND json_extract(value, '$.meta.won') " +
				"AND json_extract(value, '$.meta.badges') IS NOT NULL"
			).bind(username).all();
			return (res.results || []).map(r => { let badges = null; try { badges = typeof r.badges === 'string' ? JSON.parse(r.badges) : r.badges; } catch { badges = null; } return { stake: r.stake, badges }; });
		},
		// prefix scan, ordered by key — for per-item queues (each row a separate key)
		// that must survive concurrent writers. Callers use controlled prefixes with
		// no LIKE metacharacters (no _ or %), so no escaping is needed.
		// (a key RANGE, not LIKE 'prefix%': SQLite's LIKE is case-insensitive, so it can't use the primary-key index and
		// scanned the whole table on every call — ~95% of all D1 rows read, 2026-10-22. The range is exact: '_' / '%' in a
		// prefix (usernames have '_') no longer act as wildcards, and keys compare byte-wise as stored.)
		list: async (prefix) => {
			const res = await db.prepare('SELECT key, value FROM mp_store WHERE key >= ? AND key < ? ORDER BY key').bind(prefix, prefixEnd(prefix)).all();
			return (res.results || []).map(r => ({ key: r.key, value: JSON.parse(r.value) }));
		},
		// several rows by key in one query (in chunks of 90, as existing below): a Map of key -> value for the ones there.
		// For small rows only (the Watch page's pools: betcur: / betm: rows).
		getMany: async (keys) => {
			const out = new Map();
			for (let i = 0; i < (keys || []).length; i += 90) {
				const part = keys.slice(i, i + 90);
				const res = await db.prepare(`SELECT key, value FROM mp_store WHERE key IN (${part.map(() => '?').join(',')})`).bind(...part).all();
				for (const r of res.results || []) out.set(r.key, JSON.parse(r.value));
			}
			return out;
		},
		// which of these keys exist: one query that reads keys only (never the values: a replay row can be 1 MB).
		// In chunks of 90 (D1 binds at most 100 parameters to a statement).
		existing: async (keys) => {
			const out = new Set();
			for (let i = 0; i < (keys || []).length; i += 90) {
				const part = keys.slice(i, i + 90);
				const res = await db.prepare(`SELECT key FROM mp_store WHERE key IN (${part.map(() => '?').join(',')})`).bind(...part).all();
				for (const r of res.results || []) out.add(r.key);
			}
			return out;
		},
		deleteKeys: async (keys) => {
			if (!keys || !keys.length) return;
			const ph = keys.map(() => '?').join(',');
			await db.prepare(`DELETE FROM mp_store WHERE key IN (${ph})`).bind(...keys).run();
		},
		// GC: drop rows under a prefix whose last write is older than ttlSec (uses the
		// maintained updated_at column, so it's one indexed DELETE — no read/parse).
		// Controlled prefixes only (no LIKE metacharacters), same as list().
		// keepable: leave a row whose value says `keep: true` (a replay its owner kept past the sweep: replay-keep)
		sweepOld: async (prefix, ttlSec, keepable) => {
			const cutoff = Math.floor(Date.now() / 1000) - ttlSec;
			await db.prepare('DELETE FROM mp_store WHERE key >= ? AND key < ? AND updated_at < ?' + (keepable ? " AND json_extract(value, '$.keep') IS NOT 1" : '')).bind(prefix, prefixEnd(prefix), cutoff).run();
		},
		// mark a row kept (or not) WITHOUT touching updated_at: a kept replay is skipped by its sweep, and one let go
		// expires when it would have anyway (its last real write + the prefix's TTL), not a month after the unpin
		setKeep: async (k, keep) => {
			const r = await db.prepare(keep ? "UPDATE mp_store SET value = json_set(value, '$.keep', json('true')) WHERE key = ?" : "UPDATE mp_store SET value = json_remove(value, '$.keep') WHERE key = ?").bind(k).run();
			const changes = r && r.meta ? r.meta.changes : r && r.changes;
			return Number(changes) > 0;
		},
	};
}

// ---------- abuse brakes ----------
// One coarse fixed-window counter per bucket — a SINGLE key, overwritten each hit
// (the current window is stored in the value), so the rl:* keyspace stays bounded
// by identities × actions rather than growing a row per window. Returns true when
// the hit is within the limit. Approximate under concurrency, by design.
// TIER 1 — the brake used to cost as much as the thing it was braking: every
// guarded call did a D1 setJSON, which DOUBLED every write action and put a row
// write behind read-only polls (cardstate, card-poll, tuning-get, replay fetches).
// With three players that was roughly half the daily write budget.
//
// These are explicitly approximate ("abuse BRAKES, not precise quotas" — the
// counter was already non-atomic and could under-count a burst), so an in-isolate
// counter keeps the same guarantee at zero rows. It resets when an isolate
// recycles and is per-colo rather than global, which is the trade: a determined
// attacker spread across colos gets a larger multiple of the ceiling than before.
// For that reason the SECURITY-sensitive buckets below stay durable.
const memBuckets = new Map();   // bucket -> { win, n }
function rateLimitMem(bucket, limit, windowMs) {
	const win = Math.floor(Date.now() / windowMs);
	const cur = memBuckets.get(bucket);
	const n = (cur && cur.win === win) ? cur.n + 1 : 1;
	memBuckets.set(bucket, { win, n });
	// bound the map so a long-lived isolate can't grow it without limit
	if (memBuckets.size > 5000) { for (const k of memBuckets.keys()) { memBuckets.delete(k); if (memBuckets.size <= 2500) break; } }
	return n <= limit;
}
// Brute-force protection must survive an isolate recycle and be global, so these
// keep paying a row per attempt. All of them are RARE by nature (a human logging
// in, creating an account, changing a recovery email), so they cost nothing at play time.
const DURABLE_BUCKETS = /^(login|reg|set-email):/;
async function rateLimit(store, bucket, limit, windowMs) {
	if (!DURABLE_BUCKETS.test(bucket)) return rateLimitMem(bucket, limit, windowMs);
	const key = 'rl:' + bucket;
	const win = Math.floor(Date.now() / windowMs);
	const cur = await store.get(key);
	const n = (cur && cur.win === win) ? cur.n + 1 : 1;
	await store.setJSON(key, { win, n });
	return n <= limit;
}
// Cloudflare sets cf-connecting-ip; fall back through x-forwarded-for to a shared
// bucket. Only used to bucket the two unauthenticated beacons — never stored.
const clientIp = (req) => ((req.headers.get('cf-connecting-ip') || req.headers.get('x-forwarded-for') || 'anon').split(',')[0].trim() || 'anon').slice(0, 45);

// Names of the friends actively watching `runner`'s broadcast. A spectator
// heartbeats spec:<runner>:<viewer> on each cardstate poll; those seen within
// SPEC_WINDOW_MS are live. Scanned on publish (bounded by the spectator count).
async function listWatchers(store, runner, now) {
	const prefix = 'spec:' + runner + ':';
	const rows = await store.list(prefix);
	const names = [];
	for (const r of rows) if (now - (+r.value || 0) < SPEC_WINDOW_MS) names.push(r.key.slice(prefix.length));
	return names; // full list (the SPEC_CAP enforcement below keeps it small; display sites slice)
}
// aggregate watchers across a match's participants (a spectator may watch any of
// them), excluding the participants themselves (a player isn't a watcher).
async function aggregateWatchers(store, humans, now) {
	const set = new Set();
	for (const h of humans) for (const w of await listWatchers(store, h, now)) if (!humans.includes(w)) set.add(w);
	return [...set];
}
// the active spectator names for `who`'s CURRENT game — duel → aggregate across
// the match's participants; solo/run → just who's own watchers. Drives the cap.
async function gameWatchers(store, cs, who, now) {
	if (cs && typeof cs.room === 'string' && cs.room.startsWith('m:')) {
		const cm = await store.get('cardmatch:' + cs.room.slice(2));
		if (cm) {
			const seats = cm.seats || [{ seat: 0, name: cm.host }, ...(cm.guest ? [{ seat: 1, name: cm.guest }] : [])];
			const humans = cm.humans || seats.filter(s => s.name).map(s => s.name);
			return aggregateWatchers(store, humans, now);
		}
	}
	return listWatchers(store, who, now);
}

// Lazy garbage collection. Runs at most once per GC_INTERVAL_MS across all requests
// (a `gc:last` marker gates it), sweeping each ephemeral prefix past its TTL. The
// gc:last read-modify-write isn't atomic, but a concurrent double-sweep just deletes
// the same dead rows twice — idempotent. Returns whether it swept.
// The share of authenticated requests that try the sweep (GC_RATE). MP_GC_RATE (0..1) overrides it, read per
// request: the server tests set 0, because a sweep drawn at random stamps `gc:last` in the middle of a check that
// a request wrote exactly its own rows (CI 2026-10-27: micatro_progress_server_test read ["gc:last", ...]).
const GC_RATE = 0.1;
function gcRate() {
	const v = typeof process !== 'undefined' && process.env ? process.env.MP_GC_RATE : undefined;
	const n = v == null || v === '' ? NaN : Number(v);
	return Number.isFinite(n) ? Math.min(1, Math.max(0, n)) : GC_RATE;
}
async function maybeGC(store, now) {
	const last = await store.get('gc:last');
	if (last && now - last < GC_INTERVAL_MS) return false;
	await store.setJSON('gc:last', now); // claim the slot first
	for (const [prefix, ttl, keep] of GC_TABLE) await store.sweepOld(prefix, ttl, keep === 'keep');
	return true;
}

// ---------- auth ----------
const sign = (payload) => createHmac('sha256', SECRET).update(payload).digest('hex');

function makeToken(username) {
	const exp = Date.now() + TOKEN_DAYS * 864e5;
	const payload = `${username}.${exp}`;
	return `${payload}.${sign(payload)}`;
}

function verifyToken(token) {
	const m = /^(.+)\.(\d+)\.([0-9a-f]{64})$/.exec(token || '');
	if (!m) return null;
	const payload = `${m[1]}.${m[2]}`;
	const want = Buffer.from(sign(payload));
	const got = Buffer.from(m[3]);
	if (want.length !== got.length || !timingSafeEqual(want, got)) return null;
	if (Date.now() > +m[2]) return null;
	return m[1];
}

// the ONE owner/admin check for every owner-only action (tuning, art, todos,
// gifts, grant-all, the stats/errors dashboards). MP_ADMINS (comma-separated
// usernames) in wrangler.jsonc / the Cloudflare Pages env overrides the default
// — the hardcoded-'mgibbie' copies this replaces silently ignored it.
function isAdmin(username) {
	return (process.env.MP_ADMINS || 'mgibbie').split(',').map(s => s.trim().toLowerCase()).filter(Boolean).includes(username);
}

// ---------- game data ----------
// A fresh account owns a full playset of the starter-deck pool: 2 copies of every
// card any class's starter deck uses (1 for Legendaries, the most a deck may run).
// Everything beyond that is opened from packs.
const STARTER_PACKS = 40;
function startingCollection() {
	// the curated starter set (generated: per-class starter decks + dungeon/heist/
	// tombs run starter decks) — NOT the whole common/uncommon pool
	const col = { ...STARTING_COLLECTION };
	// plus every card the ready-made 40-card PvP starter SLOTS use, so the decks we
	// pre-save into a new account are always legal to play
	for (const def of STARTER_SLOT_DEFS) grantCards(col, def.cards);
	return col;
}

// One-time top-up, run on any authenticated request. The test phase used to hand
// every account the entire pool; when it ends, accounts fall back to what they
// actually own — which for older accounts was a single copy of each starter card.
// Bring everyone to the current baseline, keep their saved decks legal by granting
// the cards those decks use, and pay out the same welcome packs a new account gets.
async function grantStarterBaseline(store, username, user) {
	let changed = false;
	user.collection = user.collection || {};
	if (!user.starterBaselineV2) {
		for (const [id, n] of Object.entries(startingCollection())) {
			user.collection[id] = Math.max(user.collection[id] || 0, n);
		}
		for (const slot of user.decks || []) grantCards(user.collection, slot.cards || []);
		user.packs = (user.packs || 0) + STARTER_PACKS;
		user.starterBaselineV2 = true;
		changed = true;
	}
	// V3: the extra per-class 40-card starter decks. Grant their cards, and hand
	// existing accounts the new deck slots (once, and never a duplicate).
	if (!user.startersV3) {
		for (const def of STARTER_SLOT_DEFS) grantCards(user.collection, def.cards);
		if (!Array.isArray(user.decks)) user.decks = [];
		const have = new Set(user.decks.map(d => (d.name || '') + '|' + (d.classId || '')));
		for (const def of STARTER_SLOT_DEFS) {
			const key = def.name + '|' + def.classId;
			if (!have.has(key) && user.decks.length < MAX_DECK_SLOTS) {
				user.decks.push({ id: newDeckId(), name: def.name, classId: def.classId, cards: [...def.cards] });
			}
		}
		user.startersV3 = true;
		changed = true;
	}
	// V4: the curated starter set (per-class starter-deck templates + run-mode decks,
	// via STARTING_COLLECTION). Grant its cards so an existing account can load a
	// starter template and Save/play it.
	if (!user.startersV4) {
		for (const [id, n] of Object.entries(STARTING_COLLECTION)) {
			user.collection[id] = Math.max(user.collection[id] || 0, n);
		}
		user.startersV4 = true;
		changed = true;
	}
	// V5: pre-save all 18 per-class starter-deck templates as slots (V4 already
	// granted their cards). Dedup by name|classId so an existing account's legacy
	// starter decks aren't duplicated; stop at the slot cap.
	if (!user.startersV5) {
		if (!Array.isArray(user.decks)) user.decks = [];
		const have = new Set(user.decks.map(d => (d.name || '') + '|' + (d.classId || '')));
		for (const d of STARTER_DECKS_LIST) {
			const key = d.name + '|' + d.classId;
			if (!have.has(key) && user.decks.length < MAX_DECK_SLOTS) {
				user.decks.push({ id: newDeckId(), name: d.name, classId: d.classId, cards: [...d.cards] });
				have.add(key);
			}
		}
		user.startersV5 = true;
		changed = true;
	}
	if (changed) await store.setJSON(username, user);
}

// Migrate the old per-class deck object to a list of up to 40 PvP deck slots
// (one-time). Legacy 10-card starter decks aren't valid 40-card PvP decks and
// are dropped; if that leaves you with none, you get a Mage Starter so you can
// duel right away. Runs once per account (guarded by decksMigrated) — after
// that, deleting your last deck leaves you with none, by design.
async function normalizeDecks(store, username, user) {
	if (user.decksMigrated && Array.isArray(user.decks)) return;
	let slots = [];
	if (Array.isArray(user.decks)) {
		slots = user.decks.filter(d => d && Array.isArray(d.cards));
	} else if (user.decks && typeof user.decks === 'object') {
		for (const [classId, cards] of Object.entries(user.decks)) {
			if (Array.isArray(cards) && cards.length === DECK_SIZE) {
				slots.push({ id: newDeckId(), name: classId, classId, cards: cards.map(String) });
			}
		}
	}
	if (!slots.length) {
		const slot = mageStarterSlot();
		slots.push(slot);
		grantCards(user.collection, slot.cards);
	}
	user.decks = slots.slice(0, MAX_DECK_SLOTS);
	user.decksMigrated = true;
	await store.setJSON(username, user);
}

const WEIGHTS = [['common', 60], ['uncommon', 25], ['rare', 10], ['epic', 4], ['legendary', 1]];
const RARE_PLUS = [['rare', 75], ['epic', 20], ['legendary', 5]];

function rollPack() {
	const byRarity = {};
	for (const [id, [rarity]] of Object.entries(POOL)) (byRarity[rarity] = byRarity[rarity] || []).push(id);
	const pull = (table) => {
		const total = table.reduce((s, [, w]) => s + w, 0);
		let r = Math.random() * total, rarity = table[0][0];
		for (const [name, w] of table) { r -= w; if (r <= 0) { rarity = name; break; } }
		const order = ['legendary', 'epic', 'rare', 'uncommon', 'common'];
		while (!byRarity[rarity]?.length) rarity = order[Math.min(order.indexOf(rarity) + 1, order.length - 1)];
		const pool = byRarity[rarity];
		return pool[Math.floor(Math.random() * pool.length)];
	};
	const out = [];
	for (let i = 0; i < PACK_SIZE - 1; i++) out.push(pull(WEIGHTS));
	out.push(pull(RARE_PLUS));
	return out;
}

// legacy class-id spellings some imports used — canonicalize before comparing,
// or cards the builder happily shows get rejected at save (the 278-card
// demonhunter/deathknight lockout, fixed 2026-08-27; data is normalized too,
// this guards against future import drift)
const CLASS_ID_ALIASES = { demonhunter: 'demon_hunter', deathknight: 'death_knight' };
const canonClassId = c => String(c || '').split('__').map(p => CLASS_ID_ALIASES[p] || p).join('__');

function deckError(classId, deck, collection) {
	if (!STARTER_DECKS[classId]) return 'unknown class';
	if (!Array.isArray(deck) || deck.length !== DECK_SIZE) return `deck must be exactly ${DECK_SIZE} cards`;
	const counts = {};
	for (const id of deck) {
		const info = POOL[id];
		if (!info) return `not a collectible card: ${id}`;
		const rarity = info[0], cardClass = canonClassId(info[1]);
		if (cardClass !== 'neutral' && cardClass !== classId
			&& !cardClass.split('__').includes(classId)) return `${id} is not a ${classId} card`;
		counts[id] = (counts[id] || 0) + 1;
		const cap = rarity === 'legendary' ? MAX_LEGENDARY_COPIES : MAX_COPIES;
		if (counts[id] > cap) return `too many copies of ${id}`;
		if (counts[id] > (collection[id] || 0)) return `you don't own ${counts[id]}x ${id}`;
	}
	return null;
}

// optional commander + companion ride alongside the 40 (their own zones); each
// must be the right kind and legal for the deck's class (or neutral)
const loadoutClassOk = (cls, classId) => cls === 'neutral' || cls === classId || cls.split('__').includes(classId);
function loadoutError(classId, commander, companion) {
	if (commander) { const L = LOADOUTS[commander]; if (!L || L.kind !== 'commander') return `invalid commander: ${commander}`; if (!loadoutClassOk(L.cls, classId)) return `${commander} is not a ${classId} commander`; }
	if (companion) { const L = LOADOUTS[companion]; if (!L || L.kind !== 'companion') return `invalid companion: ${companion}`; if (!loadoutClassOk(L.cls, classId)) return `${companion} is not a ${classId} companion`; }
	return null;
}

// Opt-in debug override: every account effectively owns a full playset (2 of each
// card, 1 per Legendary), computed from the pool rather than stored. Off by default
// — accounts use their real, stored collections, so cards have to be earned from
// packs. Turn it back on with MP_TEST_PHASE=1 (this override never writes to a
// user's blob, so flipping it either way is non-destructive).
const TEST_PHASE = (process.env.MP_TEST_PHASE ?? '0') !== '0';
const FULL_COLLECTION = (() => {
	const col = {};
	for (const [id, [rarity]] of Object.entries(POOL)) {
		col[id] = rarity === 'legendary' ? MAX_LEGENDARY_COPIES : MAX_COPIES;
	}
	return col;
})();
const effectiveCollection = (u) => TEST_PHASE ? FULL_COLLECTION : u.collection;

const publicState = (u, username) => ({
	username,
	collection: effectiveCollection(u),
	decks: u.decks,
	packs: u.packs,
	packInbox: u.packInbox || 0,
	packCap: PACK_INBOX_CAP,
	packTimerMs: PACK_TIMER_MS,
	nextPackMs: packEtaMs(u, Date.now()),
	stats: u.stats,
	dust: u.dust || 0,
	gold: u.gold || 0, goldImported: !!u.goldImported, packPrice: GOLD_PACK_PRICE,
	arenaBest: u.arenaBest || null,
	friendCode: u.friendCode || null,
	friends: u.friends || [],
	email: u.email || null, // optional recovery email — SELF state only (never in pubprofile)
	featuredClaimed: !!(u.featuredClaims && u.featuredClaims[Math.floor(Date.now() / (7 * 86400000))]), // Card of the Week already collected this week?
});

// ---------- friends ----------
const ONLINE_MS = 90_000; // a heartbeat within 90s counts as online

// ---------- go-live alerts ----------
// (owner, 2026-11-19) A player can ask to be told when a friend starts a game they can watch: all their friends, or
// some. The ask is one small row per follower, `golive:<follower>` = {all, friends: [...], mute: [...]} (golive-get /
// golive-set; durable, never swept). The alert is a bell message in the follower's DM inbox (chat:dm:<follower>,
// {from, text, emote: null, ts, kind: 'golive', watch: {kind, matchId?}}) that the top bar shows under Alerts with a
// Watch button. It is decided where presence is written, ONLY on a change from not live (offline, or online in no
// watchable game) to live: a heartbeat that keeps a player live costs no write, and none of the followers' rows are
// read. One alert per friend per GOLIVE_GAP_MS at most (`golivelast:<friend>`, written only when an alert goes out).
const GOLIVE_GAP_MS = () => +(typeof process !== 'undefined' && process.env && process.env.MP_GOLIVE_GAP_MS) || 10 * 60_000;
// what a presence status is live in (the watchable kinds of site/livewatch.js activityFromStatus) -> {kind, matchId?} | null
function liveKindOf(status) {
	const st = String(status || '');
	if (st.startsWith('battling:')) return { kind: 'pokemon', matchId: st.slice('battling:'.length) };
	if (st.startsWith('card:')) return { kind: 'card' };
	if (st.startsWith('factory:')) return { kind: 'factory' };
	if (st.startsWith('micatro:') || st.startsWith('micatropvp:match:')) return { kind: 'micatro' };
	if (st === 'micasurvivor:run') return { kind: 'micasurvivor' };
	if (st === 'roaming' || st.startsWith('visiting:')) return { kind: 'world' };
	const solo = Object.keys(SOLO_LIVE).find(g => st.startsWith(g + ':'));
	return solo ? { kind: solo } : null;
}
// the last presence liveness this isolate saw per player ({live, ts}): a heartbeat of a player already known to be live
// (seen live within ONLINE_MS, so they can't have gone offline since) needs no read of their old presence row
const GOLIVE_SEEN = new Map();
async function oldPresenceFor(store, username, now) {
	const k = GOLIVE_SEEN.get(username);
	if (k && k.live && now - k.ts < ONLINE_MS) return { status: k.status, lastSeen: k.ts };
	return await store.get('presence:' + username);
}
// presence of `username` is about to become/has become `status` (old = their presence row before): alert the followers
// on a not-live -> live change. `label`: what the alert says they are playing.
async function goLiveCheck(store, user, username, old, status, label, now) {
	const nk = liveKindOf(status);
	if (GOLIVE_SEEN.size > 5000) GOLIVE_SEEN.clear();
	GOLIVE_SEEN.set(username, { live: !!nk, status, ts: now });
	if (!nk) return 0;
	const wasLive = !!old && now - (+old.lastSeen || 0) < ONLINE_MS && !!liveKindOf(old.status);
	if (wasLive) return 0;
	return await goLiveSend(store, user, username, nk, label, now);
}
async function goLiveSend(store, user, username, nk, label, now) {
	const friends = Array.isArray(user && user.friends) ? user.friends : [];
	if (!friends.length) return 0;
	const last = await store.get('golivelast:' + username);
	if (last && now - (+last || 0) < GOLIVE_GAP_MS()) return 0;
	const asks = await Promise.all(friends.map(f => store.get('golive:' + f)));
	const to = friends.filter((f, i) => {
		const a = asks[i];
		if (!a || typeof a !== 'object') return false;
		return a.all ? !(Array.isArray(a.mute) && a.mute.includes(username)) : Array.isArray(a.friends) && a.friends.includes(username);
	});
	if (!to.length) return 0;
	await store.setJSON('golivelast:' + username, now);
	const KIND_NAME = { pokemon: 'a Pokémon battle', card: 'Battlecards', factory: 'the Battle Frontier', micatro: 'Micatro', micasurvivor: 'MicaSurvivor', world: 'the Overworld', scoundrel: 'Scoundrel', pears: 'Pair of Pears', pokespire: 'Pokespire', descent: 'Descent', flatlands: 'Flatlands', b333ps: 'b333ps simulator', pocket: 'Pocket Enhanced', pokechess: 'PokéChess', poketactica: 'Poketactica', rpets: 'Rainbow Pets', shadowcircuit: 'Shadow Circuit', deepvein: 'Deepvein', bubblebop: 'Bubblebop', loaded: 'Loaded', inkwell: 'Inkwell', marblefall: 'Marblefall', geekchess: 'Geek Chess' };
	const what = String(label || '').replace(/[\u0000-\u001f<>]/g, ' ').trim().slice(0, 48) || KIND_NAME[nk.kind] || 'a game';
	const msg = { from: username, text: ('🔴 ' + username + ' is live: ' + what).slice(0, 140), emote: null, ts: now, kind: 'golive', watch: { kind: nk.kind, ...(nk.matchId ? { matchId: String(nk.matchId).slice(0, 40) } : {}) } };
	let sent = 0;
	for (const f of to) {
		// (guarded on the row as read, retried: a DM posted meanwhile is never clobbered)
		for (let i = 0; i < 4; i++) {
			const cur = await store.getWithLength('chat:dm:' + f);
			const list = Array.isArray(cur.value) ? cur.value : [];
			if (await store.setIfLength('chat:dm:' + f, [...list, msg].slice(-40), cur.n)) { sent++; break; }
		}
	}
	return sent;
}
const randCode = () => Array.from({ length: 6 },
	() => 'ABCDEFGHJKLMNPQRSTUVWXYZ'[Math.floor(Math.random() * 24)]).join(''); // no I/O

// every account gets a unique 6-letter friend code + a friends list; backfill
// older accounts that predate the feature
async function ensureFriendFields(store, username, user) {
	if (user.friendCode && Array.isArray(user.friends)) return false;
	if (!Array.isArray(user.friends)) user.friends = [];
	if (!user.friendCode) {
		let code;
		for (let i = 0; i < 12; i++) {
			code = randCode();
			if (!(await store.get('code:' + code))) break;
		}
		user.friendCode = code;
		await store.setJSON('code:' + code, username);
	}
	await store.setJSON(username, user);
	return true;
}

const json = (body, status = 200) => new Response(JSON.stringify(body), {
	status, headers: { 'content-type': 'application/json' },
});

// ---------- handler ----------
/** The first string after every key that starts with `prefix` (the upper bound of a prefix range scan): the prefix with
 *  its last UTF-16 unit bumped by one. ('' -> '￿', all keys.) */
function prefixEnd(prefix) {
	if (!prefix) return '￿';
	return prefix.slice(0, -1) + String.fromCharCode(prefix.charCodeAt(prefix.length - 1) + 1);
}

export default async function handler(req, env) {
	if (req.method !== 'POST') return json({ error: 'POST only' }, 405);
	// reject an oversized body before reading it (a huge snapshot/intent/junk blob)
	if (+(req.headers.get('content-length') || 0) > MAX_BODY_BYTES) return json({ error: 'payload too large' }, 413);
	let body;
	try { body = await req.json(); } catch { return json({ error: 'bad json' }, 400); }
	if (!body || typeof body !== 'object' || Array.isArray(body)) return json({ error: 'bad request' }, 400);
	let store = userStore(env.MP_DB);   // (let: once the account is read, its writes are guarded: guardAccount)
	const action = body.action;

	if (action === 'register') {
		// per-IP brake BEFORE any work (each register runs a full scrypt)
		if (!(await rateLimit(store, 'reg:' + clientIp(req), REG_LIMIT[0], REG_LIMIT[1]))) return json({ error: 'too many new accounts from here — try again later' }, 429);
		const username = String(body.username || '').trim().toLowerCase();
		const password = String(body.password || '');
		if (!/^[a-z0-9_]{3,20}$/.test(username)) return json({ error: 'username: 3–20 letters, numbers, _' }, 400);
		if (password.length < 6) return json({ error: 'password: 6+ characters' }, 400);
		if (await store.get(username)) return json({ error: 'that name is taken' }, 409);
		const salt = randomBytes(16).toString('hex');
		const hash = (await scrypt(password, salt)).toString('hex');
		let code;
		for (let i = 0; i < 12; i++) {
			code = randCode();
			if (!(await store.get('code:' + code))) break;
		}
		const collection = startingCollection();
		const decks = starterSlots(); // all 18 per-class starter-deck templates, pre-saved
		const user = {
			salt, hash, created: Date.now(),
			collection,
			decks,                  // 18 ready starter decks (one per class); up to 40 slots
			decksMigrated: true,
			packs: STARTER_PACKS, // a stack of welcome packs to build a collection from
			packInbox: 0,
			packTimerBase: Date.now(), // the 12-hour free-pack timer starts now
			starterBaselineV2: true,
			startersV3: true,
			startersV4: true,
			startersV5: true,
			stats: { runs: 0, wins: 0, packsOpened: 0, lastReward: 0 },
			friendCode: code,
			friends: [],
		};
		await store.setJSON('code:' + code, username);
		await store.setJSON(username, user);
		return json({ token: makeToken(username), state: publicState(user, username) });
	}

	if (action === 'login') {
		// per-IP brake BEFORE the lookup + scrypt: unlimited attempts were both a
		// password brute-force lane and a CPU amplifier (one scrypt per attempt)
		if (!(await rateLimit(store, 'login:' + clientIp(req), LOGIN_LIMIT[0], LOGIN_LIMIT[1]))) return json({ error: 'too many attempts — wait a minute' }, 429);
		const username = String(body.username || '').trim().toLowerCase();
		const row = await store.get(username);
		// One answer for "no such account" and "wrong password", and one scrypt either way: the
		// reply (and its timing) must not say which usernames exist. A row that isn't an account
		// (an unprefixed system key that happens to fit the username rule) counts as no account.
		const user = row && typeof row.salt === 'string' && typeof row.hash === 'string' ? row : null;
		const hash = (await scrypt(String(body.password || ''), user ? user.salt : LOGIN_DUMMY_SALT)).toString('hex');
		const a = Buffer.from(hash), b = Buffer.from(user ? user.hash : '');
		if (!user || a.length !== b.length || !timingSafeEqual(a, b)) return json({ error: LOGIN_REFUSED }, 401);
		return json({ token: makeToken(username), state: publicState(user, username) });
	}

	// ---------- lightweight, cookieless analytics (no accounts / cookies / IPs) ----------
	// A page beacon bumps a daily rollup of which pages/modes get opened, so we can
	// see what people actually use. Unauthenticated by design (anonymous visitors
	// count too); a per-day key cap stops junk from growing the doc without bound.
	if (action === 'hit') {
		if (!(await rateLimit(store, 'hit:' + clientIp(req), HIT_LIMIT[0], HIT_LIMIT[1]))) return json({ ok: true }); // silently drop a flood — it's fire-and-forget analytics
		const ev = String(body.ev || '').toLowerCase().replace(/[^a-z0-9:_-]/g, '').slice(0, 40);
		if (ev) {
			const key = 'stat:' + new Date().toISOString().slice(0, 10); // UTC day
			const doc = (await store.get(key)) || {};
			if ((ev in doc) || Object.keys(doc).length < 400) { doc[ev] = (doc[ev] || 0) + 1; doc._total = (doc._total || 0) + 1; }
			await store.setJSON(key, doc);
		}
		return json({ ok: true });
	}
	// ---------- client error beacon (uncaught crashes → a daily rollup) ----------
	// So a crash for a real player surfaces (view at /errors.html) instead of dying
	// silently in their console. Unauthenticated + no PII (message/location/browser
	// only); deduped by a hash of msg+where so an error LOOP can't flood, and the
	// per-day key cap bounds the doc.
	if (action === 'err') {
		if (!(await rateLimit(store, 'err:' + clientIp(req), ERR_LIMIT[0], ERR_LIMIT[1]))) return json({ ok: true }); // drop a flood; the client already dedups + caps
		const clip = (s, n) => String(s == null ? '' : s).slice(0, n);
		const msg = clip(body.msg, 300), where = clip(body.where, 200);
		const page = clip(body.page, 80).replace(/[^a-z0-9:/_.-]/gi, ''), ua = clip(body.ua, 120);
		if (msg) {
			const key = 'err:' + new Date().toISOString().slice(0, 10);
			const doc = (await store.get(key)) || {};
			let h = 5381; const sig = msg + '|' + where + '|' + page; for (let i = 0; i < sig.length; i++) h = ((h << 5) + h + sig.charCodeAt(i)) | 0; // djb2 dedup
			const id = (h >>> 0).toString(36);
			if (doc[id]) { doc[id].count++; doc[id].last = Date.now(); }
			else if (Object.keys(doc).length < 300) { doc[id] = { count: 1, msg, where, page, ua, first: Date.now(), last: Date.now() }; }
			await store.setJSON(key, doc);
		}
		return json({ ok: true });
	}
	// unauthenticated, COUNTS-ONLY view of today's error rollup. The health
	// canary reads this every 15 minutes as its D1-read probe and to alert on a
	// crash spike; counts disclose nothing sensitive. The full error CONTENT
	// (messages, pages, user agents) stays owner-only behind 'errors'.
	if (action === 'err-summary') {
		if (!(await rateLimit(store, 'esum:' + clientIp(req), RGET_LIMIT[0], RGET_LIMIT[1]))) return json({ error: 'slow down' }, 429);
		const day = new Date().toISOString().slice(0, 10);
		const doc = (await store.get('err:' + day)) || {};
		let total = 0, distinct = 0;
		for (const v of Object.values(doc)) { total += (v && v.count) || 0; distinct++; }
		return json({ date: day, total, distinct });
	}

	// ---------- shared game replays ----------
	// A shared replay is a packed tape (client codec: gzipped snapshots). Uploading
	// one (replay-put) requires a token; VIEWING one (replay-get) is public so a
	// share link opens for logged-out visitors too. Tapes GC after 30 days. Bounded
	// by REPLAY_MAX_BYTES + a plausible-code regex so we never store arbitrary junk.
	// (Poketactica's map maker: loading a shared map by its code is public too, like a replay)
	if (action === 'ptmap-get') {
		if (!(await rateLimit(store, 'rget:' + clientIp(req), RGET_LIMIT[0], RGET_LIMIT[1]))) return json({ error: 'slow down' }, 429);
		return handlePtmap({ action, body, store, username: null, json, now: Date.now(), rnd: Math.random });
	}
	if (action === 'replay-get') {
		if (!(await rateLimit(store, 'rget:' + clientIp(req), RGET_LIMIT[0], RGET_LIMIT[1]))) return json({ error: 'slow down' }, 429);
		const id = String(body.id || '');
		if (!/^[a-f0-9]{8,20}$/.test(id)) return json({ error: 'bad id' }, 400);
		const rec = await store.get('replay:' + id);
		if (!rec || !rec.code) return json({ error: 'not found' }, 404);
		return json({ code: rec.code });
	}
	// THE REPLAY FEED, read (TV mode's interdimensional mode, watch/watch.js): the newest replays from every account,
	// {replays: [{game, id, label, when, by}]}. Public, like a replay's own link: TV mode works for a visitor who is not
	// logged in. A visitor is not shown the overworld's (login-only); a replay whose row is gone is left out.
	if (action === 'replay-feed') {
		if (!(await rateLimit(store, 'rget:' + clientIp(req), RGET_LIMIT[0], RGET_LIMIT[1]))) return json({ error: 'slow down' }, 429);
		const me = verifyToken((req.headers.get('authorization') || '').replace(/^Bearer\s+/i, '')), now = Date.now();
		const feed = (await store.get(REPLAY_FEED_KEY)) || {};
		const list = (Array.isArray(feed.ids) ? feed.ids : []).filter((e) => e && REPLAY_FEED_GAMES.includes(e.g) && libIdOk(e.g, e.id) && typeof e.by === 'string' && now - (+e.when || 0) < REPLAY_LIB_TTL_MS
			&& (me || !REPLAY_FEED_LOGIN_ONLY.includes(e.g)));
		const have = await store.existing(list.map((e) => REPLAY_LIB_PREFIX[e.g] + e.id));
		return json({ replays: list.filter((e) => have.has(REPLAY_LIB_PREFIX[e.g] + e.id)).slice(0, REPLAY_FEED_SHOWN).map((e) => ({ game: e.g, id: e.id, label: e.label || '', when: +e.when || 0, by: e.by })) });
	}
	// public read of a run playlist (the /?rrun= link) — same shape of guard as replay-get
	if (action === 'replay-playlist-get') {
		if (!(await rateLimit(store, 'rget:' + clientIp(req), RGET_LIMIT[0], RGET_LIMIT[1]))) return json({ error: 'slow down' }, 429);
		const id = String(body.id || '');
		if (!/^[a-f0-9]{8,20}$/.test(id)) return json({ error: 'bad id' }, 400);
		const rec = await store.get('rplaylist:' + id);
		if (!rec || !Array.isArray(rec.ids) || !rec.ids.length) return json({ error: 'not found' }, 404);
		return json({ ids: rec.ids, meta: rec.meta || {} });
	}

	// public read of a finished PLAY-BY-MAIL match's replay (battlecards ?amreplay=<match id>): {id} -> the index of
	// its turns ({players, winner, segs: [{k, by, turn, frames}]}), {id, k} -> one turn's packed tape. Only once the match
	// is over: until then a tape would show the other player's hand.
	if (action === 'amreplay-get') {
		if (!(await rateLimit(store, 'rget:' + clientIp(req), RGET_LIMIT[0], RGET_LIMIT[1]))) return json({ error: 'slow down' }, 429);
		const id = String(body.id || '');
		if (!/^[A-Z]{12}$/.test(id)) return json({ error: 'bad id' }, 400);
		const m = await store.get('amatch:' + id);
		const idx = await store.get('amtape:' + id);
		if (!m || m.game === 'pokemon' || !idx || !Array.isArray(idx.segs) || !idx.segs.length) return json({ error: 'not found' }, 404);
		if (m.status !== 'over') return json({ error: 'the match is still being played' }, 403);
		if (body.k != null) {
			const k = Math.floor(+body.k);
			if (!idx.segs.some(s => s.k === k)) return json({ error: 'not found' }, 404);
			const seg = await store.get('amtape:' + id + ':' + k);
			if (!seg || !seg.code) return json({ error: 'not found' }, 404);
			return json({ code: seg.code });
		}
		return json({ players: m.players, winner: m.winner ?? null, segs: idx.segs.map(s => ({ k: s.k, by: s.by, turn: s.turn, frames: s.frames })) });
	}

	// public read of a MICATRO run replay (/micatro/?replay=<id>, /mr/<id>) — the same guard as replay-get
	if (action === 'micatro-replay-get') {
		if (!(await rateLimit(store, 'rget:' + clientIp(req), RGET_LIMIT[0], RGET_LIMIT[1]))) return json({ error: 'slow down' }, 429);
		const id = String(body.id || '');
		if (!REPLAY_ID_RE.test(id)) return json({ error: 'bad id' }, 400);
		const rec = await store.get('mreplay:' + id);
		if (!rec || !rec.code) return json({ error: 'not found' }, 404);
		return json({ code: rec.code, meta: rec.meta || {}, by: rec.by || '', when: rec.when || 0 });
	}

	// public read of a POCKET ENHANCED match replay (/pocketenhanced/?replay=<id>) — the same guard as replay-get
	if (action === 'pocket-replay-get') {
		if (!(await rateLimit(store, 'rget:' + clientIp(req), RGET_LIMIT[0], RGET_LIMIT[1]))) return json({ error: 'slow down' }, 429);
		const id = String(body.id || '');
		if (!REPLAY_ID_RE.test(id)) return json({ error: 'bad id' }, 400);
		const rec = await store.get('pkreplay:' + id);
		if (!rec || !rec.code) return json({ error: 'not found' }, 404);
		return json({ code: rec.code, meta: rec.meta || {}, by: rec.by || '', when: rec.when || 0 });
	}

	// public read of an OVERWORLD battle replay (/overworld/?owreplay=<id>) — the same guard as replay-get
	if (action === 'owreplay-get') {
		if (!(await rateLimit(store, 'rget:' + clientIp(req), RGET_LIMIT[0], RGET_LIMIT[1]))) return json({ error: 'slow down' }, 429);
		const id = String(body.id || '');
		if (!REPLAY_ID_RE.test(id)) return json({ error: 'bad id' }, 400);
		const rec = await store.get('owreplay:' + id);
		if (!rec || !rec.code) return json({ error: 'not found' }, 404);
		return json({ code: rec.code, meta: rec.meta || {}, by: rec.by || '', when: rec.when || 0 });
	}

	// public read of a MICASURVIVOR run replay (/micasurvivor/?replay=<id>, /msr/<id>) — the same guard as replay-get
	if (action === 'micasurvivor-replay-get') {
		if (!(await rateLimit(store, 'rget:' + clientIp(req), RGET_LIMIT[0], RGET_LIMIT[1]))) return json({ error: 'slow down' }, 429);
		const id = String(body.id || '');
		if (!REPLAY_ID_RE.test(id)) return json({ error: 'bad id' }, 400);
		// U4: one segment of a session ({id, seg})
		if (body.seg != null) {
			const seg = Number(body.seg);
			if (!Number.isInteger(seg) || seg < 0 || seg >= MSURV_SESSION_SEGS) return json({ error: 'bad segment' }, 400);
			const sg = await store.get('msurvseg:' + id + ':' + seg);
			if (!sg || !sg.code) return json({ error: 'not found' }, 404);
			return json({ code: sg.code, seg });
		}
		const rec = await store.get('msurvreplay:' + id);
		if (rec && rec.code) return json({ code: rec.code, meta: rec.meta || {}, by: rec.by || '', when: rec.when || 0 });
		// U4: a session -> its index (the viewer fetches the segments it needs)
		const sess = await store.get('msurvsess:' + id);
		if (!sess || !Array.isArray(sess.idx) || !sess.idx.length) return json({ error: 'not found' }, 404);
		return json({ session: { v: 2, idx: sess.idx, players: sess.players || [], done: !!sess.done, end: sess.end || null }, meta: sess.meta || {}, by: sess.by || '', when: sess.when || 0 });
	}

	// live art/sprite tuning overrides — PUBLIC read: every game client fetches
	// these at boot and merges them over the committed tuning files, so an
	// owner save from the live site (see tuning-save below) takes effect for
	// everyone without a deploy. A dev session later folds them into the repo
	// files (tools/pull-live-tuning.mjs) and clears these keys.
	if (action === 'tuning-get') {
		if (!(await rateLimit(store, 'tget:' + clientIp(req), TGET_LIMIT[0], TGET_LIMIT[1]))) return json({ error: 'slow down' }, 429);
		const [art, sprite, artIds, audio, species] = await Promise.all([
			store.get('owner_tuning_art'), store.get('owner_tuning_sprite'), store.get('owner_art_ids'), store.get('owner_tuning_audio'), store.get('owner_tuning_species'),
		]);
		// audio: the owner's audio swaps ("<kind>:<id>" -> replacement; site/audioswap.js), read by every game
		return json({ art: art || null, sprite: sprite || null, artIds: artIds || [], audio: audio || null, species: species || null });   // species: the owner's species swaps (overworld/species_swaps.js)
	}

	// a live replacement IMAGE (saved from arttune on the live site; ids listed by
	// tuning-get above). PUBLIC read so every client can render it; only ids in
	// the owner-maintained list are fetchable, so this can't probe arbitrary keys.
	if (action === 'art-fetch') {
		if (!(await rateLimit(store, 'afetch:' + clientIp(req), AFETCH_LIMIT[0], AFETCH_LIMIT[1]))) return json({ error: 'slow down' }, 429);
		const id = String(body.id || '');
		const ids = (await store.get('owner_art_ids')) || [];
		if (!ids.includes(id)) return json({ error: 'no such override' }, 404);
		const dataUrl = await store.get('owner_art:' + id);
		if (!dataUrl) return json({ error: 'no such override' }, 404);
		return json({ dataUrl });
	}

	// DESCENT co-op rooms (Plans/DESCENT_PLAN.md stage 10). Exact key `dscoop:<CODE>` only: {rev, host, at, members: [{u, key, char}]}.
	// A member's place in `members` is their SEAT (0 = the host; at most 4), and `key` is that seat's ticket to the relay
	// (server/relay/): a random string, given only to that member, good for this room. The relay holds no secret and reads
	// no database: it asks here whether a ticket is good (descent-coop-check, below: no login, since the ticket is the proof).
	const DESCENT_COOP_CODE = /^[A-HJKMNP-Z2-9]{5}$/;
	const descentCoopCode = () => { const A = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', b = randomBytes(5); let c = ''; for (let i = 0; i < 5; i++) c += A[b[i] % A.length]; return c; };
	const descentCoopChar = (c) => (Number.isInteger(c) && c >= 0 && c <= 3 ? c : 0);
	if (action === 'descent-coop-check') {
		if (!(await rateLimit(store, 'dcc:' + clientIp(req), 600, 60_000))) return json({ error: 'slow down' }, 429);
		const code = String(body.code || ''), row = DESCENT_COOP_CODE.test(code) ? await store.get('dscoop:' + code) : null;
		const m = row && Array.isArray(row.members) && Number.isInteger(body.seat) ? row.members[body.seat] : null;
		const a = Buffer.from(String(body.key || '').slice(0, 64)), b = Buffer.from(m ? String(m.key) : '');
		if (!m || a.length !== b.length || !timingSafeEqual(a, b)) return json({ ok: false });
		return json({ ok: true, name: m.u, char: descentCoopChar(m.char) });
	}

	// everything below requires a valid token
	const username = verifyToken((req.headers.get('authorization') || '').replace(/^Bearer\s+/i, ''));
	if (!username) return json({ error: 'not logged in' }, 401);
	const user = await store.get(username);
	if (!user) return json({ error: 'account gone' }, 401);
	store = guardAccount(store, username, user);
	const bets = makeBets({ store, now: msurvNow(), maxOwned: MAX_OWNED_COPIES, bcRarity: id => (POOL[id] ? POOL[id][0] : null), stateKey: g => (g === 'micatro' ? 'micatrostate:' : g === 'cards' ? 'cardstate:' : g === 'micasurvivor' ? 'msurvlive:' : g === 'overworld' ? 'owbet:' : Object.prototype.hasOwnProperty.call(SOLO_LIVE, g) ? SOLO_LIVE[g] : null) });   // (stage 2: Battlecards' and MicaSurvivor's rows; stage 3: the overworld's owbet:)
	// OVERWORLD bets (stage 3, server/bets.mjs OW_KIND): the player's page sends what can be bet on now (`bet`: a battle or a
	// Battle Frontier run on publish-factory; a minigame or a mail battle on publish-world), on calls it makes anyway. Its
	// row, owbet:<user> {bet, ts}, is written only when it changed (or every OWBET_REFRESH_MS) and only while someone
	// watches (a bettor watches) or a market on it is still open, so a battle nobody watches or bets on writes nothing more.
	// A reported result settles at once (bets.onPublish). -> {riding, bettors} | null
	const OWBET_REFRESH_MS = 60_000;
	const owBetPublish = async (raw, watchers) => {
		if (!raw || typeof raw !== 'object') return null;
		const now = msurvNow();
		const prev = await store.get('owbet:' + username);
		const rep = bets.cleanReport(raw, prev && prev.bet, now, { mode: String(raw.md || '') });
		if (!rep) return null;
		const riding = await bets.onPublish('overworld', username, rep, false, false).catch(() => null);
		const live = !!riding && !riding.settled;
		if ((watchers > 0 || live) && (!prev || JSON.stringify(prev.bet || null) !== JSON.stringify(rep) || now - (+prev.ts || 0) >= OWBET_REFRESH_MS)) await store.setJSON('owbet:' + username, { bet: rep, ts: now });
		return riding || { riding: 0, bettors: 0 };
	};
	// abuse brake on the write/relay-heavy actions (bucketed per account), applied
	// before the per-request maintenance writes below so a flood is cheap to reject
	const rl = RATE_LIMITS[action];
	if (rl && !(await rateLimit(store, action + ':' + username, rl[0], rl[1]))) return json({ error: 'slow down' }, 429);
	// opportunistic GC on a fraction of authenticated traffic (the interval marker
	// keeps the actual sweep to ~once per GC_INTERVAL_MS regardless of how often it's called)
	if (Math.random() < gcRate()) await maybeGC(store, Date.now());
	await ensureFriendFields(store, username, user); // backfill code/friends
	await normalizeDecks(store, username, user); // migrate to 40 PvP deck slots + seed a Mage Starter
	await grantStarterBaseline(store, username, user); // starter-deck playset + welcome packs (once)
	if (accruePacks(user, Date.now())) await store.setJSON(username, user); // drip the 12h free packs into the inbox

	if (action === 'state') return json({ state: publicState(user, username) });

	// ---------- optional recovery email ----------
	// Entirely opt-in — accounts never require one. If a player forgets their
	// password, an email on file lets the owner verify it's really them before
	// resetting the account. Stored on the user doc; surfaced ONLY in the
	// account's own authenticated state (publicState) — pubprofile never has it.
	// An empty email removes it.
	if (action === 'set-email') {
		const email = String(body.email || '').trim().toLowerCase();
		if (!email) {
			delete user.email; delete user.emailSetAt;
			await store.setJSON(username, user);
			return json({ ok: true, email: null, state: publicState(user, username) });
		}
		if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return json({ error: 'that does not look like an email address' }, 400);
		user.email = email;
		user.emailSetAt = Date.now();
		await store.setJSON(username, user);
		return json({ ok: true, email, state: publicState(user, username) });
	}

	// ---------- owner dashboards (stats.html / errors.html) ----------
	// Reads of the daily rollups the two anonymous beacons above feed. Owner-only:
	// crash text, page paths, and user agents are nobody else's business.
	if (action === 'stats' || action === 'errors') {
		if (!isAdmin(username)) return json({ error: 'owner only' }, 403);
		const kind = action === 'stats' ? 'stat:' : 'err:';
		const n = Math.max(1, Math.min(31, parseInt(body.days, 10) || 7));
		const now = Date.now(), days = [];
		for (let i = 0; i < n; i++) {
			const day = new Date(now - i * 86400000).toISOString().slice(0, 10);
			const doc = await store.get(kind + day);
			if (doc) days.push(action === 'stats' ? { date: day, counts: doc } : { date: day, errors: doc });
		}
		return json({ days });
	}

	// ---------- owner to-do inbox (Design Wiki "New Version" notes) ----------
	// Every card page on the wiki shows the owner a note box; submissions land
	// here as a single JSON list (key 'owner_todo', newest last) that a dev
	// session later reads and clears ("check the internal to do list" — also
	// readable directly via `wrangler d1 execute magepunk-users`). Owner-only:
	// the username comes from the verified token above, not the client.
	// owner save from the live tuners: stores the full tuning map as a server
	// override (public via tuning-get above). kind: 'art' | 'sprite'.
	if (action === 'tuning-save') {
		if (!isAdmin(username)) return json({ error: 'owner only' }, 403);
		const kind = body.kind === 'sprite' ? 'sprite' : body.kind === 'art' ? 'art' : body.kind === 'audio' ? 'audio' : body.kind === 'species' ? 'species' : null;
		if (!kind) return json({ error: 'bad kind' }, 400);
		const content = body.content;
		if (!content || typeof content !== 'object' || Array.isArray(content)) return json({ error: 'bad content' }, 400);
		// species swaps (the /fakemon/ page): "all:<species>" | "wild:…" | "trainer:…" -> a species id
		if (kind === 'species') {
			const es = Object.entries(content);
			if (es.length > 4000) return json({ error: 'too many swaps' }, 400);
			for (const [k, v] of es) if (!/^(all|wild|trainer):[\w:.\-]{1,160}$/.test(k) || typeof v !== 'string' || !/^[a-z0-9][a-z0-9\-]{0,40}$/.test(v)) return json({ error: 'bad swap', key: String(k).slice(0, 120) }, 400);
		}
		// audio swaps (the /audioswap/ page): a flat table of short strings, "<kind>:<id>" -> replacement. Every game reads
		// it, so its shape is checked here: nothing else gets into the table.
		if (kind === 'audio') {
			const es = Object.entries(content);
			if (es.length > 4000) return json({ error: 'too many swaps' }, 400);
			for (const [k, v] of es) if (!/^[a-z]{2}\.[a-z]+:[\w.\- ]{1,100}$/.test(k) || typeof v !== 'string' || !/^(-|[\w.\-]{1,100}|\/[\w.\-\/]{1,160}\.ogg)$/.test(v) || v.includes('..')) return json({ error: 'bad swap', key: String(k).slice(0, 120) }, 400);
		}
		if (JSON.stringify(content).length > 400000) return json({ error: 'too large' }, 400);
		await store.setJSON('owner_tuning_' + kind, Object.keys(content).length ? content : null);
		return json({ ok: true, count: Object.keys(content).length });
	}

	// owner save of a live replacement IMAGE (arttune's upload on the live site,
	// where /dev/save-art doesn't exist). Served publicly via art-fetch above;
	// a dev session folds these into battlecards/art/ (pull-live-tuning) and
	// clears the keys. Bounded: a handful of pending images, each one 768px jpeg.
	if (action === 'art-save') {
		if (!isAdmin(username)) return json({ error: 'owner only' }, 403);
		const id = String(body.id || '');
		if (!/^[a-z0-9_]+$/.test(id)) return json({ error: 'bad card id' }, 400);
		const dataUrl = String(body.dataUrl || '');
		if (!/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(dataUrl)) return json({ error: 'expected a base64 jpeg data URL' }, 400);
		if (dataUrl.length > ART_OVERRIDE_MAX) return json({ error: 'image too large' }, 400);
		const ids = (await store.get('owner_art_ids')) || [];
		if (!ids.includes(id) && ids.length >= ART_OVERRIDE_SLOTS) return json({ error: 'too many pending images — fold them into the repo first' }, 400);
		await store.setJSON('owner_art:' + id, dataUrl);
		if (!ids.includes(id)) { ids.push(id); await store.setJSON('owner_art_ids', ids); }
		return json({ ok: true, count: ids.length });
	}

	if (action === 'todo-add' || action === 'todo-list' || action === 'todo-done') {
		if (!isAdmin(username)) return json({ error: 'owner only' }, 403);
		const list = (await store.get('owner_todo')) || [];
		if (action === 'todo-add') {
			const text = String(body.text || '').trim().slice(0, 2000);
			if (!text) return json({ error: 'empty note' }, 400);
			list.push({
				ts: Date.now(),
				cardId: String(body.cardId || '').slice(0, 80),
				cardName: String(body.cardName || '').slice(0, 120),
				text,
			});
			while (list.length > 500) list.shift(); // bounded; oldest notes yield
			await store.setJSON('owner_todo', list);
			return json({ ok: true, count: list.length });
		}
		if (action === 'todo-list') return json({ todos: list });
		// todo-done: {ts} removes one note, {tsList:[...]} removes an exact batch.
		// There is deliberately NO clear-everything: a wipe would swallow notes
		// filed while a batch was being applied (this raced once, 2026-08-27) —
		// every removal names the exact timestamps it read.
		const drop = new Set((Array.isArray(body.tsList) ? body.tsList : [body.ts]).map(Number));
		const next = list.filter(e => !drop.has(e.ts));
		await store.setJSON('owner_todo', next.length ? next : null);
		return json({ ok: true, count: next.length });
	}

	// ---------- owner joker-design inbox (Design Wiki "Pokermon jokers not in the game yet") ----------
	// The to-do inbox's twin for NEW Pokermon jokers: each card on designwiki/#/pokermon-jokers (a canonical species with no
	// joker in Pokermon / Nacho / Pokermon+) shows the owner a "Submit design" box; a design lands here, in ONE exact key
	// ('owner_todo:jokers', a JSON list, oldest first; the ':' keeps it out of the username keyspace, /^[a-z0-9_]{3,20}$/, and no GC
	// prefix covers it) as {ts, dex, name, ability, rarity, cost, notes}. A dev session
	// later reads it ("do the joker design list" in CLAUDE.md), implements the jokers in the Pokermon mod and clears what it
	// applied. Owner-only (isAdmin; the username comes from the verified token above). Every write is guarded on the row's
	// length (setIfLength) and retried on a conflict, so an append never clobbers another append or a clear; a clear names
	// exact timestamps (no clear-everything, as todo-done).
	// THE SPRITE LAB'S VERDICTS (owner, 2026-12-18: the Sprite Completion Project; /spritelab/). The owner walks around as each
	// creature, plays its animations, and says Yes / No / Reroll on its sheet. Kept in ONE row, 'spritelab:verdicts' (the ':' keeps it
	// out of the username keyspace; no GC prefix covers it): { "<set>/<id>": { v, note, ts } }, read back by a dev session that
	// regenerates what was turned down. Owner-only (isAdmin). Each write names one sheet, is guarded on the row's length and retried, so
	// two quick verdicts never clobber each other; v null clears that one sheet's verdict (never the whole row).
	if (action === 'spritelab-verdict' || action === 'spritelab-verdicts') {
		if (!isAdmin(username)) return json({ error: 'owner only' }, 403);
		const KEY = 'spritelab:verdicts', MAX = 8000;
		if (action === 'spritelab-verdicts') return json({ verdicts: (await store.get(KEY)) || {} });
		const set = String(body.set || ''), id = String(body.id ?? ''), v = body.v == null ? null : String(body.v), note = String(body.note || '').trim();
		if (!/^[a-z0-9_-]{1,24}$/.test(set)) return json({ error: 'bad set' }, 400);
		if (!/^-?[0-9]{1,6}$/.test(id)) return json({ error: 'bad id' }, 400);
		if (v != null && !['yes', 'no', 'reroll'].includes(v)) return json({ error: 'a verdict is yes, no or reroll' }, 400);
		if (note.length > 300) return json({ error: 'the note is too long' }, 400);
		const k = set + '/' + id;
		for (let attempt = 0; attempt < 12; attempt++) {
			if (attempt) await new Promise(r => setTimeout(r, Math.random() * 10 * attempt));
			const cur = await store.getWithLength(KEY);
			const all = cur.value && typeof cur.value === 'object' && !Array.isArray(cur.value) ? { ...cur.value } : {};
			if (v == null) delete all[k];
			else { if (!all[k] && Object.keys(all).length >= MAX) return json({ error: 'the verdict list is full' }, 400); all[k] = { v, ...(note ? { note } : {}), ts: Date.now() }; }
			if (await store.setIfLength(KEY, Object.keys(all).length ? all : null, cur.n)) return json({ ok: true, verdict: all[k] || null, count: Object.keys(all).length });
		}
		return json({ error: 'the verdict list is busy — try again' }, 409);
	}
	if (action === 'joker-design-add' || action === 'joker-design-list' || action === 'joker-design-done') {
		if (!isAdmin(username)) return json({ error: 'owner only' }, 403);
		const KEY = 'owner_todo:jokers';
		if (action === 'joker-design-list') {
			const list = (await store.get(KEY)) || [];
			const dex = body.dex == null ? null : Number(body.dex);
			return json({ designs: dex == null ? list : list.filter(e => e.dex === dex) });
		}
		let entry = null, drop = null;
		if (action === 'joker-design-add') {
			const dex = Number(body.dex);
			if (!Number.isSafeInteger(dex) || dex === 0 || dex > 1025) return json({ error: 'bad dex number' }, 400);
			const ability = String(body.ability || '').trim();
			if (!ability) return json({ error: 'write the ability first' }, 400);
			const name = String(body.name || '').trim(), rarity = String(body.rarity || '').trim(), notes = String(body.notes || '').trim();
			if (ability.length > JOKER_DESIGN_MAX.ability || notes.length > JOKER_DESIGN_MAX.notes || name.length > JOKER_DESIGN_MAX.name || rarity.length > JOKER_DESIGN_MAX.rarity) return json({ error: 'too long' }, 400);
			let cost = null;
			if (body.cost != null && String(body.cost).trim() !== '') {
				cost = Number(body.cost);
				if (!Number.isInteger(cost) || cost < 0 || cost > 99) return json({ error: 'cost must be a whole number 0-99' }, 400);
			}
			entry = { dex, name, ability, rarity, cost, notes };
		} else {
			drop = new Set((Array.isArray(body.tsList) ? body.tsList : [body.ts]).map(Number).filter(Number.isFinite));
			if (!drop.size) return json({ error: 'name the designs to clear (tsList)' }, 400);
		}
		for (let attempt = 0; attempt < 12; attempt++) {
			// (lost the race: back off a random moment so the writers stop moving in lock-step)
			if (attempt) await new Promise(r => setTimeout(r, Math.random() * 10 * attempt));
			const cur = await store.getWithLength(KEY);
			const list = Array.isArray(cur.value) ? cur.value : [];
			let next;
			if (entry) {
				if (list.length >= JOKER_DESIGN_MAX.entries) return json({ error: 'the joker design list is full — apply it first' }, 400);
				const last = list.length ? list[list.length - 1].ts : 0;
				next = [...list, { ts: Math.max(Date.now(), last + 1), ...entry }];
			} else next = list.filter(e => !drop.has(e.ts));
			if (await store.setIfLength(KEY, next.length ? next : null, cur.n)) {
				return json(entry ? { ok: true, count: next.length, design: next[next.length - 1] } : { ok: true, count: next.length });
			}
		}
		return json({ error: 'the joker design list is busy — try again' }, 409);
	}

	// ---------- Bug Report Review list (playtesters -> owner) ----------
	// The to-do inbox's twin for BUGS (2026-10-01). The playtesters (MP_BUG_REPORTERS,
	// default Instinct + Muse, remytest — the account Remy's bot signs in with, and instinctgauntlet — Instinct's second account)
	// and the owner file reports from /bugs/, the in-game
	// OPTIONS > REPORT A BUG, or straight at this API (Remy's bot). Each report is
	// its OWN row ('bug:<ts>-<user>') — reports run to 10KB+ of markdown, and a
	// per-row store makes "done" race-free (exact keys, never a wipe). The owner
	// reviews at /bugreview/; "do the bug report review list" = a dev session
	// reads them, fixes, and marks them done. The reporter comes from the verified
	// token, never the client.
	if (action === 'bug-add' || action === 'bug-mine' || action === 'bug-list' || action === 'bug-done') {
		const reporters = (process.env.MP_BUG_REPORTERS || 'instinctloretest0918,remygl,remytest,instinctgauntlet').split(',').map(s => s.trim().toLowerCase()).filter(Boolean);
		const canFile = isAdmin(username) || reporters.includes(username);
		const clip = (s, n) => String(s == null ? '' : s).slice(0, n);
		if (action === 'bug-add') {
			if (!canFile) return json({ error: `signed in as ${username} — bug reports are open to the playtester accounts only` }, 403);
			const text = clip(body.text, BUG_TEXT_MAX).trim();
			if (!text) return json({ error: 'empty report' }, 400);
			const mine = (await store.list('bug:')).filter(r => r.value && r.value.user === username).length;
			if (mine >= BUG_OPEN_MAX) return json({ error: `you have ${mine} open reports — wait for some to be reviewed` }, 429);
			// context: whatever the client attached (map, position, revision, page...),
			// kept as a small flat object of short strings/numbers
			const ctx = {};
			if (body.context && typeof body.context === 'object' && !Array.isArray(body.context)) {
				for (const [k, v] of Object.entries(body.context).slice(0, 24)) {
					if (/token|password|secret|auth|cookie/i.test(k)) continue;   // never store credentials
					if (typeof v === 'number' || typeof v === 'boolean') ctx[clip(k, 40)] = v;
					else if (typeof v === 'string') ctx[clip(k, 40)] = clip(v, 300);
				}
			}
			const ts = Date.now();
			const rec = {
				ts, user: username,
				title: clip(body.title, 140).trim() || clip(text.split('\n').find(l => l.trim()) || '', 140).replace(/^#+\s*/, ''),
				area: ['overworld', 'battlecards', 'pocketenhanced', 'site'].includes(body.area) ? body.area : 'overworld',
				severity: ['blocker', 'bug', 'cosmetic', 'idea'].includes(body.severity) ? body.severity : 'bug',
				text, context: ctx,
			};
			await store.setJSON(`bug:${ts}-${username}`, rec);
			return json({ ok: true, id: `${ts}-${username}` });
		}
		if (action === 'bug-mine') {
			if (!canFile) return json({ error: `signed in as ${username} — bug reports are open to the playtester accounts only` }, 403);
			const rows = (await store.list('bug:')).filter(r => r.value && r.value.user === username);
			return json({ bugs: rows.map(r => ({ id: r.key.slice(4), ts: r.value.ts, title: r.value.title, area: r.value.area, severity: r.value.severity })) });
		}
		if (!isAdmin(username)) return json({ error: 'owner only' }, 403);
		if (action === 'bug-list') {
			const rows = await store.list('bug:');
			return json({ bugs: rows.map(r => ({ id: r.key.slice(4), ...r.value })) });
		}
		// bug-done: the exact ids reviewed — there is deliberately no clear-all
		const ids = (Array.isArray(body.ids) ? body.ids : [body.id]).map(String).filter(id => /^\d{10,16}-[a-z0-9_]+$/i.test(id));
		if (!ids.length) return json({ error: 'no ids' }, 400);
		// (a creature request's image is its own row: it goes with its report, by its exact key)
		const imgs = [];
		for (const id of ids) { const v = await store.get('bug:' + id); const k = v && v.context && v.context.image; if (typeof k === 'string' && /^creatureimg:\d{10,16}$/.test(k)) imgs.push(k); }
		await store.deleteKeys([...ids.map(id => 'bug:' + id), ...imgs]);
		return json({ ok: true, removed: ids.length });
	}

	// A NEW CREATURE FROM AN IMAGE (owner, 2026-12-18: "an owner only module that i can drop an image into that will add a task to
	// the bug/reports that is basically to scale that image into a full pokemon with a name/moves/stats and then integrate it into all
	// of the games"). The Sprite Lab's "New creature" panel sends the image (a data URL, scaled to 512 px at most) with an optional name
	// idea and notes. The image is kept in its own row, 'creatureimg:<ts>' (no GC prefix covers it); the task is an ordinary bug report
	// ('bug:<ts>-<owner>', severity 'idea', context.kind 'creature', context.image the image's key), so "do the bug report review list"
	// finds it beside the rest, and bug-done removes the image with it. Owner only.
	if (action === 'creature-request' || action === 'creature-image') {
		if (!isAdmin(username)) return json({ error: 'owner only' }, 403);
		if (action === 'creature-image') {
			const k = String(body.key || '');
			if (!/^creatureimg:\d{10,16}$/.test(k)) return json({ error: 'bad key' }, 400);
			const v = await store.get(k);
			return v && v.image ? json({ image: v.image }) : json({ error: 'no such image' }, 404);
		}
		const image = String(body.image || '');
		if (!/^data:image\/(png|jpeg|webp|gif);base64,[A-Za-z0-9+/]+=*$/.test(image)) return json({ error: 'send a PNG, JPEG, WebP or GIF image' }, 400);
		if (image.length > CREATURE_IMAGE_MAX) return json({ error: 'the image is too large' }, 400);
		const name = String(body.name || '').trim().slice(0, 40), notes = String(body.notes || '').trim().slice(0, 4000);
		const open = (await store.list('bug:')).filter(r => r.value && r.value.user === username).length;
		if (open >= BUG_OPEN_MAX) return json({ error: `you have ${open} open reports — review some first` }, 429);
		const ts = Date.now(), imgKey = 'creatureimg:' + ts;
		await store.setJSON(imgKey, { ts, image });
		const text = [
			`# New creature from an image${name ? ': ' + name : ''}`,
			'',
			"The owner dropped an image into the Sprite Lab's New creature panel. Make it a full creature of the games:",
			'',
			'1. **Design it**: an original name (the idea below, if one was given), its types, base stats, abilities and a learnset of existing moves, by the game rules for fakemon; an evolution line only if the notes ask for one.',
			"2. **Its art**: a 96x96 front and back battle sprite in the overworld's style, made from the image (tools/pixel_art.py and the pixel-art skill), and its Mystery Dungeon sheet (the Sprite Completion Project's creature tool), put in the Sprite Lab for the owner's Yes / No / Reroll.",
			'3. **Every game**: the species data and the overworld (catchable, an encounter, the Pokédex), MicaSurvivor, Poketactica, Pokespire, and any other game that lists every species; each game\'s own tests pass.',
			`4. The image: context.image (${imgKey}); read it with the 'creature-image' action.`,
			...(notes ? ['', "## The owner's notes", '', notes] : []),
		].join('\n');
		const rec = { ts, user: username, title: `New creature${name ? ': ' + name : ' from an image'}`, area: 'site', severity: 'idea', text, context: { kind: 'creature', image: imgKey, ...(name ? { name } : {}) } };
		await store.setJSON(`bug:${ts}-${username}`, rec);
		return json({ ok: true, id: `${ts}-${username}`, image: imgKey });
	}

	// ---------- gifts ----------
	// A player's bag lives in THEIR localStorage (magepunk_bag_v1) and is not in
	// OW_KEYS, so nothing here can write items into an account directly. A gift
	// is therefore a message the recipient's own client claims and applies: the
	// server only ever holds the promise of the items, never the inventory.
	// Owner-only to send; anyone may list/claim their own.
	// ---------- save repairs (owner -> one player's game, applied by THEIR client) ----------
	// A repair (a story restore, a junk-item cleanup) is a full save file built from
	// the player's server copy. It used to reach them as a file sent by hand; now it
	// is queued here and their game offers it on load ("Michael sent a save repair —
	// apply?"), applying it through the normal importSave pipeline (validation,
	// backup, the stale-baseRev refusal, the server's undo slot, read-back). One
	// pending repair per player; the outcome is recorded for the owner.
	if (action === 'repair-send') {
		if (!isAdmin(username)) return json({ error: 'owner only' }, 403);
		const to = String(body.to || '').trim().toLowerCase();
		if (!to || !(await store.get(to))) return json({ error: 'no player with that username' }, 404);
		const doc = body.doc;
		if (!doc || typeof doc !== 'object' || doc.magic !== 'magepunk-ow-save' || !doc.keys || typeof doc.keys !== 'object') return json({ error: 'doc must be a magepunk-ow-save export' }, 400);
		if (JSON.stringify(doc).length > REPAIR_MAX_BYTES) return json({ error: 'repair too large' }, 413);
		const rec = { id: 'r' + Date.now().toString(36), ts: Date.now(), from: username, title: String(body.title || 'Save repair').slice(0, 100),
			note: String(body.note || '').slice(0, 400), baseRev: Number.isInteger(doc.baseRev) ? doc.baseRev : null, doc, status: 'pending' };
		// a repair the player has not answered yet is not replaced without saying so (it used to vanish silently)
		{ const was = await store.get('repair:' + to); if (was && was.status === 'pending' && body.replace !== true) return json({ error: `${to} has not answered "${was.title}" yet: send with replace: true to put this one in its place`, pending: { id: was.id, title: was.title, ts: was.ts } }, 409); }
		await store.setJSON('repair:' + to, rec);
		return json({ ok: true, id: rec.id });
	}
	if (action === 'repair-get') {
		const r = await store.get('repair:' + username);
		return json({ repair: r && r.status === 'pending' ? { id: r.id, title: r.title, note: r.note, baseRev: r.baseRev, doc: r.doc } : null });
	}
	if (action === 'repair-done') {
		const r = await store.get('repair:' + username);
		if (!r || r.id !== String(body.id || '')) return json({ error: 'no such repair' }, 404);
		r.status = body.ok ? 'applied' : 'failed';
		r.result = { ok: !!body.ok, stage: String(body.stage || '').slice(0, 40), error: body.error ? String(body.error).slice(0, 300) : null,
			appliedRev: Number.isInteger(body.appliedRev) ? body.appliedRev : null, at: Date.now() };
		delete r.doc;   // the outcome is what the owner needs; drop the 60KB payload
		await store.setJSON('repair:' + username, r);
		return json({ ok: true, status: r.status });
	}
	if (action === 'repair-status') {
		if (!isAdmin(username)) return json({ error: 'owner only' }, 403);
		const rows = await store.list('repair:');
		return json({ repairs: rows.map(x => ({ user: x.key.slice(7), id: x.value.id, title: x.value.title, status: x.value.status, ts: x.value.ts, baseRev: x.value.baseRev, result: x.value.result || null })) });
	}

	if (action === 'gift-send') {
		if (!isAdmin(username)) return json({ error: 'owner only' }, 403);
		const to = String(body.to || '').trim().toLowerCase();
		if (!to) return json({ error: 'no recipient' }, 400);
		if (!(await store.get(to))) return json({ error: 'no player with that username' }, 404);
		const items = body.items;
		if (!items || typeof items !== 'object' || Array.isArray(items)) return json({ error: 'bad items' }, 400);
		const entries = Object.entries(items);
		if (!entries.length || entries.length > 20) return json({ error: 'send between 1 and 20 item kinds' }, 400);
		const clean = {};
		for (const [id, n] of entries) {
			// the server has no item table; validate the SHAPE and let the
			// recipient's client ignore any id its bag doesn't know
			if (!/^[a-z0-9_]{2,40}$/.test(id)) return json({ error: 'bad item id: ' + id }, 400);
			const c = Number(n);
			const cap = id === 'money' ? 999999 : 999;   // `money` is an amount, not a count
			if (!Number.isInteger(c) || c < 1 || c > cap) return json({ error: id === 'money' ? 'money is 1-999999' : 'item counts are 1-999' }, 400);
			clean[id] = c;
		}
		const gift = {
			id: 'g' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
			ts: Date.now(), from: username,
			title: String(body.title || 'A gift!').slice(0, 80),
			body: String(body.body || '').slice(0, 400),
			items: clean, claimed: false,
		};
		for (let i = 0; i < 6; i++) {   // (guarded: a send at the same moment as a claim keeps both)
			const cur = await store.getWithLength('gifts:' + to), list = cur.value || [];
			if (list.filter(g => !g.claimed).length >= 20) return json({ error: 'that player has too many unclaimed gifts' }, 400);
			list.push(gift);
			if (await store.setIfLength('gifts:' + to, list, cur.n)) return json({ ok: true, gift, pending: list.filter(g => !g.claimed).length });
		}
		return json({ error: 'busy: try again' }, 409);
	}
	if (action === 'gift-list') {
		const list = (await store.get('gifts:' + username)) || [];
		return json({ gifts: list.filter(g => !g.claimed) });
	}
	if (action === 'gift-claim') {
		// Claim marks it spent and hands the items back in ONE step, so a repeated
		// call can never pay out twice — the client applies what this returns.
		// `key` (2026-11-18, Plans/STATE_MACHINES.md): the claiming device's name for this claim, noted on its side
		// BEFORE it asks. The same key asking again gets the same items again (its first answer was lost: the gift
		// used to be gone for good then); any other key is refused. Its game applies a key's items once.
		const id = String(body.id || ''), key = /^[a-z0-9]{6,32}$/.test(String(body.key || '')) ? String(body.key) : null;
		const out = g => ({ id: g.id, title: g.title, body: g.body, items: g.items, from: g.from });
		for (let i = 0; i < 6; i++) {
			const cur = await store.getWithLength('gifts:' + username), list = cur.value || [];
			const g = list.find(x => x.id === id);
			if (!g) return json({ error: 'no such gift' }, 404);
			if (g.claimed) return key && g.claimKey === key ? json({ ok: true, again: true, gift: out(g) }) : json({ error: 'already claimed' }, 409);
			g.claimed = true; g.claimedAt = Date.now(); if (key) g.claimKey = key;
			if (await store.setIfLength('gifts:' + username, list, cur.n)) return json({ ok: true, gift: out(g) });
		}
		return json({ error: 'busy: try again' }, 409);
	}

	// ---------- secret bases ----------
	// One base per player: the claimed spot key + the decoration list. Friends
	// resolve each other's claims through base-dir (spot -> owner) and read a
	// base's contents with base-get; only the owner can write their own.
	if (action === 'base-save') {
		const spot = String(body.spot || '').slice(0, 60);
		if (!spot) return json({ error: 'no spot' }, 400);
		const deco = Array.isArray(body.deco)
			? body.deco.slice(0, 24).map(d => ({ id: String(d?.id || '').slice(0, 16), x: d?.x | 0, y: d?.y | 0 }))
			: [];
		await store.setJSON('base:' + username, { spot, deco, updated_at: Date.now() });
		return json({ ok: true });
	}
	if (action === 'base-get') {
		const who = String(body.user || username).trim().toLowerCase().slice(0, 40);
		return json({ base: (await store.get('base:' + who)) || null, user: who });
	}
	if (action === 'base-dir') {
		const names = [username, ...(user.friends || [])].slice(0, 30);
		const dir = {};
		for (const n of names) {
			const b = await store.get('base:' + n);
			if (b?.spot) dir[b.spot] = n;
		}
		return json({ dir });
	}

	// ---------- async POKeMON trades (mailbox, escrowed) ----------
	// The offered mon leaves the sender's save BEFORE the offer is stored (the
	// client escrows it), so the server-held copy is the only one. Accepting
	// attaches the counterpart mon: the accepter takes the offer home in the
	// same response, and the sender's side arrives as a DELIVERY. Declines
	// return the mon the same way.
	// 2026-11-17: every write is guarded (read, change, write only if the row is still as read), so two offers to one
	// player at the same moment both land; and every step can be asked again and gives the same answer (an offer names
	// itself with `oid`; an accept with the same POKeMON is the same accept), because a game whose request died cannot
	// know whether it landed. The counterpart is put in the sender's deliveries BEFORE the trade is marked handled, so a
	// request that dies between the two leaves a trade that can still be finished, never a POKeMON with no owner.
	const mailRow = async (key, fn) => {   // fn(list) -> { list } to write, or { res } to answer without writing
		for (let i = 0; i < 6; i++) {
			const cur = await store.getWithLength(key), out = fn(Array.isArray(cur.value) ? cur.value : []);
			if (!out.list || (await store.setIfLength(key, out.list, cur.n))) return out;   // (nothing to write: an answer, or already as wanted)
		}
		return { res: json({ error: 'busy: try again' }, 409) };
	};
	const monOk = m => m && typeof m === 'object' && !Array.isArray(m);
	if (action === 'trade-offer') {
		const to = String(body.to || '').trim().toLowerCase();
		if (!to || to === username) return json({ error: 'bad recipient' }, 400);
		if (!(await store.get(to))) return json({ error: 'no player with that username' }, 404);
		if (!(user.friends || []).includes(to)) return json({ error: 'you can only offer a trade to a friend' }, 403);
		const mon = body.mon;
		if (!monOk(mon)) return json({ error: 'bad mon' }, 400);
		if (JSON.stringify(mon).length > 20_000) return json({ error: 'mon too large' }, 413);
		const oid = /^[a-z0-9]{6,24}$/.test(String(body.oid || '')) ? String(body.oid) : null;
		const t = { id: 't' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7), ts: Date.now(), from: username, mon, done: false, ...(oid ? { oid } : {}) };
		const out = await mailRow('trades:' + to, list => {
			const same = oid && list.find(x => x.oid === oid && x.from === username);
			if (same) return { res: json({ ok: true, id: same.id, again: true }) };   // (asked before: it is already there)
			if (list.filter(x => !x.done).length >= 10) return { res: json({ error: 'their trade inbox is full' }, 400) };
			return { list: [...list, t].slice(-40) };
		});
		return out.res || json({ ok: true, id: t.id });
	}
	if (action === 'trade-list') {
		const list = (await store.get('trades:' + username)) || [];
		return json({ trades: list.filter(t => !t.done).map(t => ({ id: t.id, from: t.from, mon: t.mon, ts: t.ts })) });
	}
	if (action === 'trade-accept' || action === 'trade-decline') {
		const id = String(body.id || ''), accept = action === 'trade-accept', back = body.mon;
		if (accept && !monOk(back)) return json({ error: 'bad mon' }, 400);
		if (accept && JSON.stringify(back).length > 20_000) return json({ error: 'mon too large' }, 413);
		const sig = accept ? JSON.stringify(back) : null;
		const t = ((await store.get('trades:' + username)) || []).find(x => x.id === id);
		if (!t) return json({ error: 'no such trade' }, 404);
		// handled before: the same answer to the same question, a refusal to a different one
		if (t.done && !(accept ? t.acceptedAt && t.backSig === sig : t.declinedAt)) return json({ error: 'already handled' }, 409);
		const did = (accept ? 'd' : 'r') + t.id, other = (accept ? 'r' : 'd') + t.id;
		// 1. the sender's side goes into their deliveries (once: by its id)
		const put = await mailRow('tradeback:' + t.from, dl => {
			if (dl.some(d => d.id === other)) return { res: json({ error: accept ? 'that trade was already declined' : 'that trade was already accepted' }, 409) };
			if (dl.some(d => d.id === did)) return { res: null, had: true };
			return { list: [...dl, { id: did, from: username, mon: accept ? back : t.mon, returned: !accept, claimed: false, ts: Date.now() }].slice(-40) };
		});
		if (put.res) return put.res;
		// 2. the trade is marked handled
		const mark = await mailRow('trades:' + username, list => {
			const x = list.find(y => y.id === id); if (!x) return { res: json({ error: 'no such trade' }, 404) };
			if (x.done) return { res: null };
			x.done = true; if (accept) { x.acceptedAt = Date.now(); x.backSig = sig; } else x.declinedAt = Date.now();
			return { list };
		});
		if (mark.res) return mark.res;
		return json(accept ? { ok: true, mon: t.mon, from: t.from } : { ok: true });
	}
	if (action === 'trade-deliveries') {
		const dl = (await store.get('tradeback:' + username)) || [];
		return json({ deliveries: dl.filter(d => !d.claimed).map(d => ({ id: d.id, from: d.from, mon: d.mon, returned: d.returned })) });
	}
	// claim marks it spent and hands the mon back in ONE step (gift semantics). A game that has already taken the
	// POKeMON in from trade-deliveries (and noted it in the save) claims afterwards, and need not hear the answer.
	if (action === 'trade-claim') {
		const id = String(body.id || '');
		let d = null;
		const out = await mailRow('tradeback:' + username, dl => {
			d = dl.find(x => x.id === id);
			if (!d) return { res: json({ error: 'no such delivery' }, 404) };
			if (d.claimed) return { res: json({ error: 'already claimed' }, 409) };
			d.claimed = true; d.claimedAt = Date.now();
			return { list: dl };
		});
		return out.res || json({ ok: true, delivery: { id: d.id, from: d.from, mon: d.mon, returned: d.returned } });
	}

	// a SAFE public profile of ANY player (clicked from the watcher list / chat).
	// Public-safe subset only — never the collection contents, decks, packs, or
	// friends list (those stay in the owner's publicState).
	if (action === 'pubprofile') {
		const who = String(body.username || '').trim().toLowerCase();
		const u = who && await store.get(who);
		if (!u) return json({ error: 'no such player' }, 404);
		const p = await store.get('presence:' + who);
		const online = !!(p && Date.now() - p.lastSeen < ONLINE_MS);
		const coll = effectiveCollection(u) || {};
		return json({
			profile: {
				username: who,
				online,
				status: online ? (p.status || 'online') : 'offline',
				region: online ? (p.region || '') : '',
				created: u.created || null,
				wins: (u.stats && u.stats.wins) || 0,
				runs: (u.stats && u.stats.runs) || 0,
				packsOpened: (u.stats && u.stats.packsOpened) || 0,
				uniqueCards: Object.values(coll).filter(nn => nn > 0).length,
				deckCount: Array.isArray(u.decks) ? u.decks.length : 0,
				arenaBest: u.arenaBest || null,
				isFriend: user.friends.includes(who),
				isYou: who === username,
			},
		});
	}

	// ---------- Arena leaderboard ----------
	// A player's BEST Arena run (most wins, fewest losses) is kept on their record
	// and mirrored into a single capped global board doc.
	const arenaBetter = (a, prev) => !prev || a.wins > prev.wins || (a.wins === prev.wins && a.losses < prev.losses);
	if (action === 'arena-score') {
		const wins = Math.max(0, Math.min(12, parseInt(body.wins, 10) || 0));
		const losses = Math.max(0, Math.min(3, parseInt(body.losses, 10) || 0));
		const hero = String(body.hero || '').replace(/[\u0000-\u001f]/g, '').slice(0, 32).trim();
		const run = { wins, losses, hero };
		const better = arenaBetter(run, user.arenaBest);
		if (better) { user.arenaBest = { wins, losses, hero, when: Date.now() }; await store.setJSON(username, user); }
		const best = user.arenaBest || null;
		// rebuild this player's line in the global board, re-sort, cap to 100
		const board = ((await store.get('arena:board')) || []).filter(e => e.name !== username);
		if (best) board.push({ name: username, wins: best.wins, losses: best.losses, hero: best.hero, when: best.when });
		board.sort((a, b) => b.wins - a.wins || a.losses - b.losses || a.when - b.when);
		const capped = board.slice(0, 100);
		if (better) await store.setJSON('arena:board', capped);
		const rank = capped.findIndex(e => e.name === username) + 1;
		return json({ ok: true, better, best, rank: rank || null });
	}
	if (action === 'arena-leaderboard') {
		const board = (await store.get('arena:board')) || [];
		const rank = board.findIndex(e => e.name === username) + 1;
		return json({ top: board.slice(0, 50), you: user.arenaBest ? { ...user.arenaBest, rank: rank || null } : null });
	}

	// ---------- dust & crafting ----------
	// Extra copies beyond the deck cap (2, legendaries 1) were pure waste and a
	// missing single was pure pack luck — the collection endgame dead-ended.
	// Disenchanting extras pays dust; crafting spends it on the exact card.
	if (action === 'dust-extras' || action === 'craft') {
		if (TEST_PHASE) return json({ error: 'crafting is disabled during the test phase' }, 400);
		user.dust = user.dust || 0;
		if (action === 'dust-extras') {
			let gained = 0, dusted = 0;
			const col = user.collection || {};
			for (const [id, n] of Object.entries(col)) {
				const info = POOL[id];
				if (!info || n <= 0) continue;
				const cap = info[0] === 'legendary' ? MAX_LEGENDARY_COPIES : MAX_COPIES;
				const extra = n - cap;
				const v = DUST_VALUE[info[0]];
				if (extra <= 0 || !v) continue;
				col[id] = cap;
				gained += extra * v;
				dusted += extra;
			}
			user.dust += gained;
			if (gained) await store.setJSON(username, user);
			return json({ ok: true, dusted, gained, dust: user.dust, state: publicState(user, username) });
		}
		const id = String(body.id || '');
		const info = POOL[id];
		const cost = info && CRAFT_COST[info[0]];
		if (!cost) return json({ error: 'not a craftable card' }, 400);
		const cap = info[0] === 'legendary' ? MAX_LEGENDARY_COPIES : MAX_COPIES;
		const col = user.collection || (user.collection = {});
		if ((col[id] || 0) >= cap) return json({ error: 'you already have a full playset' }, 400);
		if (user.dust < cost) return json({ error: `not enough dust (${cost} needed, you have ${user.dust})` }, 400);
		user.dust -= cost;
		col[id] = (col[id] || 0) + 1;
		await store.setJSON(username, user);
		return json({ ok: true, dust: user.dust, count: col[id], state: publicState(user, username) });
	}

	// ---------- run-mode leaderboards (the Duels-family 12-win climbs) ----------
	// Same shape as Arena: a player's best run per mode on their record + one
	// capped global board per mode. A strong Lorequest/Middle-earth/... run was
	// previously invisible — cleared once and forgotten.
	if (action === 'run-score' || action === 'run-leaderboard') {
		let mode = String(body.mode || '');
		if (!['duels', 'lorequest', 'middleearth', 'swordcoast', 'finalfantasy', 'multiverse', 'micatro', 'micatro_modded', 'micasurvivor', 'micasurvivor_expedition', 'scoundrel', 'descent', 'descent_tunnel'].includes(mode)) {
			return json({ error: 'no board for that mode' }, 400);
		}
		// MICATRO mods: a run with mods ranks on its own board ('micatro_modded'), each
		// entry tagged with its sorted mod list; vanilla runs stay on 'micatro'. A
		// 'micatro' score that carries mods is filed as modded (an old/odd client).
		let modList = null, customDeck = '';
		if ((mode === 'micatro' || mode === 'micatro_modded') && action === 'run-score') {
			modList = [...new Set((Array.isArray(body.mods) ? body.mods : [])
				.filter(m => typeof m === 'string').map(m => m.trim().toLowerCase())
				.filter(m => /^[a-z0-9_-]{1,32}$/.test(m)))].sort().slice(0, 16);
			// a CUSTOM-DECK run (the deck editor) is modded too: the vanilla board stays pure, and the
			// Modded board's row says "Custom deck: <name>"
			customDeck = String(body.customDeck ?? '').replace(/[ -]/g, ' ').slice(0, 32).trim();
			if (mode === 'micatro_modded' && !modList.length && !customDeck) return json({ error: 'a modded score needs its mods' }, 400);
			if (modList.length || customDeck) mode = 'micatro_modded';
		}
		// MICASURVIVOR EXPEDITION (DLC D0b): its own boards, one per map + difficulty; an Expedition score never lands
		// on the base board, and the Expedition board takes only Expedition scores (the micatro_modded pattern)
		const expFields = ['expMode', 'dv', 'map', 'diff'].filter(f => body[f] != null);
		if (mode === 'micasurvivor' && action === 'run-score' && expFields.length) {
			return json({ error: 'an Expedition score goes to the micasurvivor_expedition board', fields: expFields }, 400);
		}
		// Dive V8: Expedition · Dive (its own boards: the deepest floor per route, the Weekly Dive): scores and reads
		if (mode === 'micasurvivor_expedition' && (body.expMode === 'exp-dive' || body.board === 'dive')) {
			const int = (v) => (typeof v === 'number' && Number.isFinite(v) ? Math.floor(v) : NaN);
			const weekly = body.weekly === true, wk = msurvDiveWeek(Date.now());
			if (!weekly && !MSURV_DIVE_ROUTES.includes(body.route)) return json({ error: 'a Dive board needs its route', routes: MSURV_DIVE_ROUTES }, 400);
			const week = action === 'run-score' ? wk : (Number.isInteger(body.week) && body.week >= 0 && body.week <= wk ? body.week : wk);
			if (weekly && action === 'run-score' && body.week !== wk) return json({ error: 'that Weekly Dive is over', week: wk }, 400);
			// `d3: true`: a 3D Dive's own boards and bests (owner, 2026-11-12: same save, separate boards): ':3d' in both keys
			if (body.d3 !== undefined && body.d3 !== true) return json({ error: 'd3 is true or absent' }, 400);
			const co = msurvCoop(body, action === 'run-score');
			if (co.error) return json({ error: co.error }, 400);
			if (co.n && weekly) return json({ error: 'the Weekly Dive has no co-op board' }, 400);
			const sub = (weekly ? 'weekly:' + week : body.route) + (body.d3 === true ? ':3d' : '') + (co.n ? ':co' : '');
			const dKey = 'runboard:micasurvivor_expedition:dive:' + sub, bestKey = 'micasurvivor_expedition:dive:' + sub;
			user.runBest = user.runBest || {};
			const cmp = (a, b) => (a.floor - b.floor) || (b.time - a.time);
			if (action === 'run-score') {
				const floor = int(body.floor), time = int(body.time), start = weekly ? 1 : (int(body.start) || 1);
				if (!(floor >= 1 && floor <= MSURV_DIVE_MAX_FLOOR)) return json({ error: 'bad floor', max: MSURV_DIVE_MAX_FLOOR }, 400);
				if (!(time >= 0 && time <= MICASURVIVOR_MAX_TIME)) return json({ error: 'bad time', max: MICASURVIVOR_MAX_TIME }, 400);
				if (!(start === 1 || (start > 25 && (start - 1) % 25 === 0)) || start > floor) return json({ error: 'bad start floor' }, 400);
				if ((floor - start) * MSURV_DIVE_SEC_PER_FLOOR > time + 30) return json({ error: 'implausible depth', min: (floor - start) * MSURV_DIVE_SEC_PER_FLOOR - 30 }, 400);
				if (!msurvExpDvOk(body.dv)) return json({ error: 'a Dive score needs its content version' }, 400);
				// (plan 3f) a 3D Dive's replay: its own 3D tape (or its co-op party's host's), of this route and this long
				let dReplay = '';
				if (body.replay != null) {
					const rid = String(body.replay), rr = body.d3 === true && REPLAY_ID_RE.test(rid) ? await store.get('msurvreplay:' + rid) : null, m = rr && rr.meta;
					const ok = !!rr && !!m && m.d3 === true && (rr.by === username || (co.n > 0 && Array.isArray(m.coop) && m.coop.includes(username))) && m.mode === 'exp-dive' && m.map === (weekly ? String(body.route || '') : body.route) && Math.abs((m.time | 0) - time) <= 2;
					if (!ok) return json({ error: 'replay does not match this run' }, 400);
					dReplay = rid;
				}
				const dex = int(body.dex);
				const run = { ...(dReplay ? { replay: dReplay } : {}), score: floor, floor, time, start, escaped: body.escaped === true, route: weekly ? String(body.route || '').slice(0, 12) : body.route,
					kills: Math.max(0, Math.min(10_000_000, int(body.kills) || 0)), level: Math.max(1, Math.min(9999, int(body.level) || 1)),
					dex: msurvDexOk(dex) ? dex : 0, shiny: body.shiny === true, expMode: 'exp-dive', dv: body.dv, ...(co.n ? { n: co.n, team: co.team } : {}) };
				const now = Date.now(), prev = user.runBest[bestKey];
				const better = !prev || typeof prev.floor !== 'number' || cmp(run, prev) > 0;
				if (better) { user.runBest[bestKey] = { ...run, when: now }; await store.setJSON(username, user); }
				const best = user.runBest[bestKey] || null;
				const board = ((await store.get(dKey)) || []).filter(e => e.name !== username);
				if (best) board.push({ name: username, ...best });
				board.sort((a, b) => cmp(b, a) || a.when - b.when);
				const capped = board.slice(0, 100);
				if (better) await store.setJSON(dKey, capped);
				const rank = capped.findIndex(e => e.name === username) + 1;
				return json({ ok: true, better, best, rank: rank || null, board: dKey.slice('runboard:'.length), week: weekly ? wk : undefined });
			}
			const board = (await store.get(dKey)) || [];
			const r = board.findIndex(e => e.name === username) + 1, mine = user.runBest[bestKey];
			return json({ board: dKey.slice('runboard:'.length), top: board.slice(0, 50), you: mine ? { ...mine, rank: r || null } : null, week: weekly ? week : undefined });
		}
		let expSub = '';
		// DLC D13: the League board (no map or difficulty): read here; it is written by micasurvivor-exp-save-put from the saved
		// League, so a score for it is refused (the count is never the client's)
		if (mode === 'micasurvivor_expedition' && (body.board === 'league' || body.expMode === 'exp-league')) {
			if (action === 'run-score') return json({ error: 'the League board follows your saved League (micasurvivor-exp-save-put)' }, 400);
			const lb = (await store.get('runboard:micasurvivor_expedition:league')) || [];
			const lr = lb.findIndex(e => e.name === username) + 1;
			const mineL = (user.runBest || {})['micasurvivor_expedition:league'];
			return json({ board: 'league', top: lb.slice(0, 50), you: mineL ? { ...mineL, rank: lr || null } : null });
		}
		// DLC D16: the ruleset's board (MSURV_RULES above): a new-rules run, or a read of the new boards, adds ':r2'
		let rulesSub = '', expCo = { n: 0, team: [] };
		if (mode === 'micasurvivor') {
			const rules = action === 'run-score' ? msurvRulesOf(body.rules) : body.rules === MSURV_RULES ? MSURV_RULES : 1;
			if (!rules) return json({ error: 'bad rules', max: MSURV_RULES }, 400);
			if (rules === MSURV_RULES) rulesSub = ':r2';
		}
		if (mode === 'micasurvivor_expedition') {
			if (!MSURV_EXP_MAPS.includes(body.map) || !MSURV_EXP_DIFFS.includes(body.diff)) return json({ error: 'an Expedition board needs its map and difficulty', maps: MSURV_EXP_MAPS, diffs: MSURV_EXP_DIFFS }, 400);
			if (action === 'run-score' && (!MSURV_EXP_MODE_RE.test(String(body.expMode)) || !msurvExpDvOk(body.dv))) return json({ error: 'an Expedition score needs its mode and content version' }, 400);
			if (action === 'run-score' ? body.dv >= MSURV_EXP_AF_DV : body.rules === MSURV_RULES) rulesSub = ':r2';
			// 3D Expedition (owner 2026-11-12): a 3D zone plays faster than a 2D one, so its scores have their own boards:
			// `d3: true` puts ':3d' in every key (the score, time, survival and season boards and the player's bests)
			if (body.d3 !== undefined && body.d3 !== true) return json({ error: 'd3 is true or absent' }, 400);
			if (body.d3 === true) rulesSub += ':3d';   // (its replay, if any, must be a 3D tape: checked where the replay is)
			expCo = msurvCoop(body, action === 'run-score');
			if (expCo.error) return json({ error: expCo.error }, 400);
			if (expCo.n && (body.expMode === 'exp-survival' || body.board === 'survival')) return json({ error: 'Survival has no co-op board' }, 400);
			if (expCo.n) rulesSub += ':co';
			expSub = rulesSub + ':' + body.map + ':' + body.diff;
		}
		const key = 'runboard:' + mode + (mode === 'micasurvivor' ? rulesSub : '') + expSub;
		user.runBest = user.runBest || {};
		// DLC D11: an Expedition · Survival score: its own board (exact key ...:<map>:<diff>:survival), its own parts and formula
		if (mode === 'micasurvivor_expedition' && action === 'run-score' && body.expMode === 'exp-survival') {
			const int = (v) => (typeof v === 'number' && Number.isFinite(v) ? Math.floor(v) : NaN);
			const time = int(body.time), score = int(body.score);
			if (!(time >= 0 && time <= MICASURVIVOR_MAX_TIME)) return json({ error: 'bad time', max: MICASURVIVOR_MAX_TIME }, 400);
			if (!(score >= 0 && score <= 1e12)) return json({ error: 'bad score' }, 400);
			if (!(body.dv >= MSURV_EXP_SURV_DV)) return json({ error: 'a Survival score needs content version ' + MSURV_EXP_SURV_DV + ' or newer', dv: MSURV_EXP_SURV_DV }, 400);
			const pr = msurvExpSurvParts(body, time);
			if (pr.error) return json({ error: pr.error, ...(pr.max != null ? { max: pr.max } : {}) }, 400);
			const parts = pr.parts, want = msurvExpSurvScore(parts, body.diff);
			if (Math.abs(score - want) > 1) return json({ error: 'score does not match its parts', want }, 400);
			const dex = int(body.dex);
			const run = {
				score, time, kills: parts.kills, level: Math.max(1, Math.min(9999, int(body.level) || 1)), dex: msurvDexOk(dex) ? dex : 0,
				shiny: body.shiny === true, expMode: body.expMode, dv: body.dv, bosses: parts.bosses, legends: parts.legends, catches: parts.catches,
			};
			const now = Date.now(), sKey = key + ':survival', bestKey = mode + expSub + ':survival';
			const cmp = (a, b) => (a.score - b.score) || (a.time - b.time);
			const prev = user.runBest[bestKey];
			const better = !prev || typeof prev.score !== 'number' || cmp(run, prev) > 0;
			if (better) { user.runBest[bestKey] = { ...run, when: now }; await store.setJSON(username, user); }
			const best = user.runBest[bestKey] || null;
			const board = ((await store.get(sKey)) || []).filter(e => e.name !== username);
			if (best) board.push({ name: username, ...best });
			board.sort((a, b) => cmp(b, a) || a.when - b.when);
			const capped = board.slice(0, 100);
			if (better) await store.setJSON(sKey, capped);
			const rank = capped.findIndex(e => e.name === username) + 1;
			return json({ ok: true, better, best, rank: rank || null, board: sKey.slice('runboard:'.length) });
		}
		if (mode === 'micasurvivor_expedition' && action === 'run-score') {
			const int = (v) => (typeof v === 'number' && Number.isFinite(v) ? Math.floor(v) : NaN);
			const time = int(body.time), score = int(body.score);
			if (!(time >= 0 && time <= MICASURVIVOR_MAX_TIME)) return json({ error: 'bad time', max: MICASURVIVOR_MAX_TIME }, 400);
			if (!(score >= 0 && score <= 1e12)) return json({ error: 'bad score' }, 400);
			// DLC D9: the score's parts, recomputed here (a newer client must send them); an older one's under a ceiling
			const pr = msurvExpParts(body, time);
			if (pr.error) return json({ error: pr.error, ...(pr.min ? { min: pr.min } : {}) }, 400);
			const parts = pr.parts;
			if (!parts && body.dv >= MSURV_EXP_PARTS_DV) return json({ error: 'an Expedition score needs its parts', dv: MSURV_EXP_PARTS_DV }, 400);
			if (parts) {
				const want = msurvExpScore(parts, body.diff);
				if (Math.abs(score - want) > 1) return json({ error: 'score does not match its parts', want }, 400);
			} else {
				const k0 = int(body.kills) || 0;
				if (k0 > MSURV_EXP_KO_RATE * time + 200) return json({ error: 'implausible KOs' }, 400);
				const cap = msurvExpScore({ kills: Math.max(0, k0), time, dmg: MSURV_EXP_DMG_RATE * Math.max(1, time), zone: 4, bosses: 12, won: true, catches: MSURV_EXP_MAX_CATCH }, body.diff);
				if (score > cap) return json({ error: 'implausible score' }, 400);
			}
			// the run's replay (micasurvivor-replay-put): only one of YOUR uploads, and its meta must be this run's
			let replay = '';
			if (body.replay != null) {
				const rid = String(body.replay);
				const rr = REPLAY_ID_RE.test(rid) ? (await store.get('msurvreplay:' + rid)) || (await store.get('msurvsess:' + rid)) : null;   // (U4: or a session)
				const m = rr && rr.meta;
				// (a 3D score: a 3D tape, and the other way round. A co-op party's run has ONE tape, its host's: a player named in that
				//  tape's party may put it on their own row.)
				const mine3 = !!rr && (rr.by === username || (expCo.n > 0 && !!m && Array.isArray(m.coop) && m.coop.includes(username)));
				if (!rr || !mine3 || !m || (m.d3 === true) !== (body.d3 === true) || m.mode !== body.expMode || m.map !== body.map || m.diff !== body.diff
					|| Math.abs((m.time | 0) - time) > 2 || (parts && (m.kills | 0) !== parts.kills)) return json({ error: 'replay does not match this run' }, 400);
				replay = rid;
			}
			const dex = int(body.dex);
			const run = {
				score, time,
				kills: Math.max(0, Math.min(10_000_000, int(body.kills) || 0)),
				level: Math.max(1, Math.min(9999, int(body.level) || 1)),
				dex: msurvDexOk(dex) ? dex : 0,
				shiny: body.shiny === true,
				expMode: body.expMode, dv: body.dv,
				...(parts ? { zone: parts.zone, won: parts.won, bosses: parts.bosses, catches: parts.catches } : {}),
				...(replay ? { replay } : {}),
				...(expCo.n ? { n: expCo.n, team: expCo.team } : {}),
			};
			const now = Date.now();
			const cmp = (a, b) => (a.score - b.score) || (a.time - b.time);   // (D0b's order: the score, then the time)
			const bestKey = mode + expSub;
			const prev = user.runBest[bestKey];
			const better = !prev || typeof prev.score !== 'number' || cmp(run, prev) > 0;
			let userDirty = false;
			if (better) { user.runBest[bestKey] = { ...run, when: now }; userDirty = true; }
			// D9: time attack (a won run with its parts): the fastest clear, its medal
			let tOut = null, tBoard = null;
			if (parts && parts.won) {
				const tRun = { time, score, medal: msurvExpMedal(time, body.diff), kills: run.kills, level: run.level, dex: run.dex, shiny: run.shiny, dv: body.dv, catches: parts.catches, ...(replay ? { replay } : {}) };
				const tcmp = (a, b) => (b.time - a.time) || (a.score - b.score);   // (the faster; on a tie, the higher score)
				const tPrev = user.runBest[bestKey + ':time'];
				const tBetter = !tPrev || typeof tPrev.time !== 'number' || tcmp(tRun, tPrev) > 0;
				if (tBetter) { user.runBest[bestKey + ':time'] = { ...tRun, when: now }; userDirty = true; }
				tOut = { better: tBetter, best: user.runBest[bestKey + ':time'], rank: null };
				tBoard = tcmp;
			}
			if (userDirty) await store.setJSON(username, user);
			const best = user.runBest[bestKey] || null;
			const board = ((await store.get(key)) || []).filter(e => e.name !== username);
			if (best) board.push({ name: username, ...best });
			board.sort((a, b) => cmp(b, a) || a.when - b.when);
			const capped = board.slice(0, 100);
			if (better) await store.setJSON(key, capped);
			const rank = capped.findIndex(e => e.name === username) + 1;
			if (tOut) {
				const tKey = key + ':time';
				const tb = ((await store.get(tKey)) || []).filter(e => e.name !== username);
				tb.push({ name: username, ...tOut.best });
				tb.sort((a, b) => tBoard(b, a) || a.when - b.when);
				const tc = tb.slice(0, 100);
				if (tOut.better) await store.setJSON(tKey, tc);
				tOut.rank = (tc.findIndex(e => e.name === username) + 1) || null;
			}
			// D9: this week's season board (your best this season; written only when it changes)
			const sid = msurvExpSeason(msurvNow());
			const sKey = 'msurvseason:' + sid + rulesSub + ':' + body.map + ':' + body.diff;   // (DLC D16: ':r2' for the new rules)
			const sb = (await store.get(sKey)) || [];
			const mine = sb.find(e => e.name === username);
			const sBetter = !mine || cmp(run, mine) > 0;
			let sRank = sb.findIndex(e => e.name === username) + 1;
			if (sBetter) {
				const nb = sb.filter(e => e.name !== username);
				nb.push({ name: username, ...run, when: now });
				nb.sort((a, b) => cmp(b, a) || a.when - b.when);
				const sc = nb.slice(0, 100);
				sRank = sc.findIndex(e => e.name === username) + 1;
				if (sRank) await store.setJSON(sKey, sc);
			}
			return json({ ok: true, better, best, rank: rank || null, board: key.slice('runboard:'.length), time: tOut, season: { id: sid, better: sBetter && !!sRank, rank: sRank || null } });
		}
		// MICATRO ranks by the run's best single-hand SCORE (higher is better), not a
		// W/L record. Scores can outgrow 2^53 or reach Infinity (Balatro's "naneinf"):
		// JSON can't carry Infinity, so the client may send it as a string — a positive
		// non-finite score is clamped to Number.MAX_VALUE; NaN is refused.
		// A run's BIG-NUMBER score (past 1e308, e.g. "1.234e450") is kept exactly: the
		// row stores it as text (`big`) plus a sortable key (`exp`, `man`), with `score` clamped
		// to MAX_VALUE for old readers; micatroScoreCmp ranks big and plain rows together.
		if ((mode === 'micatro' || mode === 'micatro_modded') && action === 'run-score') {
			const raw = typeof body.score === 'string' ? body.score.trim() : body.score;
			let big = typeof raw === 'string' ? parseBigScore(raw) : null;
			const naneinf = !!(big && big.naneinf); // >= 1e1000: the same as Infinity
			if (naneinf) big = null;
			let score = naneinf ? Infinity : big ? Number.MAX_VALUE : typeof raw === 'number' ? raw : (typeof raw === 'string' && raw !== '' ? Number(raw) : NaN);
			if (Number.isNaN(score)) return json({ error: 'bad score' }, 400);
			if (score === Infinity) score = Number.MAX_VALUE;
			score = Math.max(0, score); // -Infinity / negatives → 0
			const clean = (v, n) => String(v ?? '').replace(/[\u0000-\u001f]/g, '').slice(0, n).trim();
			const run = {
				score,
				...(big ? { big: big.text, exp: big.exp, man: big.man } : {}),
				ante: Math.max(0, Math.min(1000, parseInt(body.ante, 10) || 0)),
				seed: clean(body.seed, 16), back: clean(body.back, 32),
				stake: Math.max(0, Math.min(99, parseInt(body.stake, 10) || 0)),
				won: !!body.won,
			};
			if (mode === 'micatro_modded') run.mods = modList;
			if (customDeck) run.customDeck = customDeck;
			// a run played with Micatro's Pages (base game since engine rev 2; off with Joker Toggle's switch, never in a challenge): noted on its row
			if (body.pages === true) run.pages = true;
			// Pokermon run badges ({nuz:true, mono:'fire'}): CLIENT-REPORTED like the score itself — the server can't
			// re-check a run, so only the shape is validated. Only a won run carries them; a bad shape is refused.
			if (body.badges != null) {
				const bd = cleanRunBadges(body.badges);
				if (!bd) return json({ error: 'bad badges' }, 400);
				if (run.won && (bd.nuz || bd.mono)) run.badges = bd;
			}
			// the run's replay (micatro-replay-put): only a well-formed id of a replay THIS player uploaded
			const rid = String(body.replay ?? '');
			if (REPLAY_ID_RE.test(rid)) { const rr = await store.get('mreplay:' + rid); if (rr && rr.by === username) run.replay = rid; }
			const prev = user.runBest[mode];
			const better = !prev || typeof prev.score !== 'number' || micatroScoreCmp(run, prev) > 0;
			if (better) { user.runBest[mode] = { ...run, when: Date.now() }; await store.setJSON(username, user); }
			const best = user.runBest[mode] || null;
			const board = ((await store.get(key)) || []).filter(e => e.name !== username);
			if (best) board.push({ name: username, ...best });
			board.sort((a, b) => micatroScoreCmp(b, a) || (b.ante || 0) - (a.ante || 0) || a.when - b.when);
			const capped = board.slice(0, 100);
			if (better) await store.setJSON(key, capped);
			const rank = capped.findIndex(e => e.name === username) + 1;
			return json({ ok: true, better, best, rank: rank || null });
		}
		// MICASURVIVOR ranks a solo run by SURVIVAL TIME (seconds, higher is better), then
		// kills, then the earliest. A time past MICASURVIVOR_MAX_TIME (or not a number) is
		// refused rather than clamped, so a bogus run can't sit at the top of the board.
		// SCOUNDREL ranks a run by DUNGEONS CLEARED (each one starts with 1 less max HP: 20 at most), then the final
		// dungeon's standard Scoundrel score (HP left, or minus the monsters left when you died there), then the earliest.
		if ((mode === 'descent' || mode === 'descent_tunnel') && action === 'run-score') {
			const int = (v) => (typeof v === 'number' && Number.isFinite(v) ? Math.floor(v) : NaN);
			const gold = int(body.gold), level = int(body.level), who = int(body.who);
			if (!(gold >= 0 && gold <= DESCENT_MAX_GOLD)) return json({ error: 'bad gold', max: DESCENT_MAX_GOLD }, 400);
			if (!(level >= 1 && level <= DESCENT_MAX_LEVEL)) return json({ error: 'bad level', max: DESCENT_MAX_LEVEL }, 400);
			const run = { gold, level, won: body.won === true, who: who >= 0 && who <= 3 ? who : 0 };
			const cmp = (a, b) => (a.gold - b.gold) || ((a.won ? 1 : 0) - (b.won ? 1 : 0)) || (a.level - b.level);
			const prev = user.runBest[mode];
			const better = !prev || typeof prev.gold !== 'number' || cmp(run, prev) > 0;
			if (better) { user.runBest[mode] = { ...run, when: Date.now() }; await store.setJSON(username, user); }
			const best = user.runBest[mode] || null;
			const board = ((await store.get(key)) || []).filter(e => e.name !== username);
			if (best) board.push({ name: username, ...best });
			board.sort((a, b) => cmp(b, a) || a.when - b.when);
			const capped = board.slice(0, 100);
			if (better) await store.setJSON(key, capped);
			const rank = capped.findIndex(e => e.name === username) + 1;
			return json({ ok: true, better, best, rank: rank || null });
		}
		if (mode === 'scoundrel' && action === 'run-score') {
			const int = (v) => (typeof v === 'number' && Number.isFinite(v) ? Math.floor(v) : NaN);
			const dungeons = int(body.dungeons), final = int(body.final);
			if (!(dungeons >= 0 && dungeons <= SCOUNDREL_MAX_DUNGEONS)) return json({ error: 'bad dungeons', max: SCOUNDREL_MAX_DUNGEONS }, 400);
			if (!(final >= -SCOUNDREL_MONSTER_SUM && final <= 40)) return json({ error: 'bad final score' }, 400);
			const run = { dungeons, final, seed: String(body.seed ?? '').replace(/[^A-Za-z0-9_-]/g, '').slice(0, 24) };
			// the run's replay (its ?replay= param): kept only when it is well-formed AND re-simulates (the engine is pure)
			// to a finished run with exactly this score on this seed, so a row's Watch link always shows the run it ranks
			if (soloReplayOk('scoundrel', body.replay)) {
				const dot = body.replay.indexOf('.'), rseed = body.replay.slice(0, dot);
				try {
					const rs = scoundrelReplay(rseed, body.replay.slice(dot + 1));
					if (rseed === run.seed && rs.result && rs.result.dungeons === dungeons && rs.result.final === final) run.replay = body.replay;
				} catch { /* a replay that does not re-simulate is dropped, the score still counts */ }
			}
			const cmp = (a, b) => (a.dungeons - b.dungeons) || (a.final - b.final);
			const prev = user.runBest[mode];
			const better = !prev || typeof prev.dungeons !== 'number' || cmp(run, prev) > 0;
			if (better) { user.runBest[mode] = { ...run, when: Date.now() }; await store.setJSON(username, user); }
			const best = user.runBest[mode] || null;
			const board = ((await store.get(key)) || []).filter(e => e.name !== username);
			if (best) board.push({ name: username, ...best });
			board.sort((a, b) => cmp(b, a) || a.when - b.when);
			const capped = board.slice(0, 100);
			if (better) await store.setJSON(key, capped);
			const rank = capped.findIndex(e => e.name === username) + 1;
			return json({ ok: true, better, best, rank: rank || null });
		}
		if (mode === 'micasurvivor' && action === 'run-score') {
			const int = (v) => (typeof v === 'number' && Number.isFinite(v) ? Math.floor(v) : NaN);
			const time = int(body.time);
			if (!(time >= 0 && time <= MICASURVIVOR_MAX_TIME)) return json({ error: 'bad time', max: MICASURVIVOR_MAX_TIME }, 400);
			const dex = int(body.dex);
			const run = {
				time,
				kills: Math.max(0, Math.min(10_000_000, int(body.kills) || 0)),
				level: Math.max(1, Math.min(9999, int(body.level) || 1)),
				dex: msurvDexOk(dex) ? dex : 0,
				shiny: body.shiny === true,
			};
			const cmp = (a, b) => (a.time - b.time) || ((a.kills || 0) - (b.kills || 0));
			const bKey = mode + rulesSub;   // (DLC D16: 'micasurvivor:r2' for the new rules)
			const prev = user.runBest[bKey];
			const better = !prev || typeof prev.time !== 'number' || cmp(run, prev) > 0;
			if (better) { user.runBest[bKey] = { ...run, when: Date.now() }; await store.setJSON(username, user); }
			const best = user.runBest[bKey] || null;
			const board = ((await store.get(key)) || []).filter(e => e.name !== username);
			if (best) board.push({ name: username, ...best });
			board.sort((a, b) => cmp(b, a) || a.when - b.when);
			const capped = board.slice(0, 100);
			if (better) await store.setJSON(key, capped);
			const rank = capped.findIndex(e => e.name === username) + 1;
			return json({ ok: true, better, best, rank: rank || null });
		}
		if (action === 'run-score') {
			const wins = Math.max(0, Math.min(12, parseInt(body.wins, 10) || 0));
			const losses = Math.max(0, Math.min(3, parseInt(body.losses, 10) || 0));
			const hero = String(body.hero || '').replace(/[\u0000-\u001f]/g, '').slice(0, 32).trim();
			const run = { wins, losses, hero };
			const better = arenaBetter(run, user.runBest[mode]);
			if (better) { user.runBest[mode] = { wins, losses, hero, when: Date.now() }; await store.setJSON(username, user); }
			const best = user.runBest[mode] || null;
			const board = ((await store.get(key)) || []).filter(e => e.name !== username);
			if (best) board.push({ name: username, wins: best.wins, losses: best.losses, hero: best.hero, when: best.when });
			board.sort((a, b) => b.wins - a.wins || a.losses - b.losses || a.when - b.when);
			const capped = board.slice(0, 100);
			if (better) await store.setJSON(key, capped);
			const rank = capped.findIndex(e => e.name === username) + 1;
			return json({ ok: true, better, best, rank: rank || null });
		}
		// DLC D9: an Expedition board's view: 'score' (D0b's), 'time' (time attack) or 'season' (a week's score board: this
		// one, or one of the MSURV_EXP_SEASONS_BACK before it). Exact keys only.
		if (mode === 'micasurvivor_expedition' && body.board != null && body.board !== 'score') {
			const view = String(body.board);
			if (view === 'survival') {   // (DLC D11: Survival's board, an exact key)
				const sb = (await store.get(key + ':survival')) || [];
				const sr = sb.findIndex(e => e.name === username) + 1;
				const mineS = user.runBest[mode + expSub + ':survival'];
				return json({ board: 'survival', top: sb.slice(0, 50), you: mineS ? { ...mineS, rank: sr || null } : null });
			}
			if (view === 'time') {
				const tb = (await store.get(key + ':time')) || [];
				const tr = tb.findIndex(e => e.name === username) + 1;
				const mineT = user.runBest[mode + expSub + ':time'];
				return json({ board: 'time', top: tb.slice(0, 50), you: mineT ? { ...mineT, rank: tr || null } : null });
			}
			if (view !== 'season') return json({ error: 'no such board', boards: ['score', 'time', 'season', 'survival'] }, 400);
			const now = msurvNow(), cur = msurvExpSeason(now);
			const sid = body.season == null ? cur : body.season;
			if (!Number.isInteger(sid) || sid > cur || sid < Math.max(1, cur - MSURV_EXP_SEASONS_BACK)) return json({ error: 'no such season', current: cur, oldest: Math.max(1, cur - MSURV_EXP_SEASONS_BACK) }, 400);
			const sb = (await store.get('msurvseason:' + sid + rulesSub + ':' + body.map + ':' + body.diff)) || [];
			const si = sb.findIndex(e => e.name === username);
			const starts = MSURV_EXP_SEASON0 + (sid - 1) * MSURV_EXP_WEEK;
			return json({ board: 'season', season: sid, current: cur, starts, ends: starts + MSURV_EXP_WEEK, now,
				top: sb.slice(0, 50), you: si >= 0 ? { ...sb[si], rank: si + 1 } : null });
		}
		const board = (await store.get(key)) || [];
		const rank = board.findIndex(e => e.name === username) + 1;
		const youKey = mode + (mode === 'micasurvivor' ? rulesSub : '') + expSub;   // (an Expedition board: the best per map + difficulty; D16: + the rules)
		return json({ top: board.slice(0, 50), you: user.runBest[youKey] ? { ...user.runBest[youKey], rank: rank || null } : null });
	}

	// ---------- PvP rating (Elo) ----------
	// The WINNER of a 1v1 live duel reports the result; both accounts' ratings
	// adjust (K=32, floor 100) and the top-100 board updates. Client-authoritative
	// like everything else in the test realm — this is a standing to climb, not
	// an anti-cheat system.
	if (action === 'duel-result') {
		const oppName = String(body.opponent || '').trim().toLowerCase();
		if (!oppName || oppName === username) return json({ error: 'bad opponent' }, 400);
		const opp = await store.get(oppName);
		if (!opp) return json({ error: 'no such opponent' }, 404);
		const rw = user.pvpRating || 1000, rl = opp.pvpRating || 1000;
		const expect = 1 / (1 + Math.pow(10, (rl - rw) / 400));
		const delta = Math.round(32 * (1 - expect));
		user.pvpRating = rw + delta;
		opp.pvpRating = Math.max(100, rl - delta);
		await store.setJSON(username, user);
		await store.setJSON(oppName, opp);
		const board = ((await store.get('pvp:board')) || []).filter(e => e.name !== username && e.name !== oppName);
		const winsOf = u => u.stats?.modes?.pvp?.wins || 0;
		board.push({ name: username, rating: user.pvpRating, wins: winsOf(user), when: Date.now() });
		board.push({ name: oppName, rating: opp.pvpRating, wins: winsOf(opp), when: Date.now() });
		board.sort((a, b) => b.rating - a.rating || a.when - b.when);
		const capped = board.slice(0, 100);
		await store.setJSON('pvp:board', capped);
		return json({ ok: true, rating: user.pvpRating, delta: +delta, rank: (capped.findIndex(e => e.name === username) + 1) || null });
	}
	if (action === 'pvp-leaderboard') {
		const board = (await store.get('pvp:board')) || [];
		const rank = board.findIndex(e => e.name === username) + 1;
		return json({ top: board.slice(0, 50), you: user.pvpRating ? { rating: user.pvpRating, rank: rank || null } : null });
	}

	// upload a packed replay tape → a short id for the shareable ?rshare= link
	if (action === 'replay-put') {
		const code = String(body.code || '');
		if (code.length > REPLAY_MAX_BYTES || !/^[GR]1\.[A-Za-z0-9_-]+$/.test(code)) return json({ error: 'bad replay' }, 400);
		let id;
		for (let i = 0; i < 8; i++) { id = randomBytes(4).toString('hex'); if (!(await store.get('replay:' + id))) break; } // 8 hex chars — short enough for a /r/<id> link; collisions retried, tapes GC in 30 days
		const when = Date.now();
		await store.setJSON('replay:' + id, { code, by: username, when });
		// the account's replay library (a Battlecards tape, or a PokéChess / Poketactica one: body.game)
		await replayLibAdd(store, username, ['pokechess', 'poketactica'].includes(body.game) ? body.game : 'battlecards', id, body.label, when);
		return json({ id });
	}

	// upload a finished MICATRO run's replay → its id (the leaderboard row + share link point at it).
	// {code, meta, id?}: with `id` naming one of YOUR replays the row is overwritten in place — a win's
	// replay grows to cover the Endless run that followed, and the board's link stays valid.
	// Validates the packed recipe (unpacked under a cap): {v:number, seed, actions:[{type}] <= 20000, modVersions?, engineRev?,
	// pvp?, pvp_match?} (a Multiplayer match: validPvpRecipe).
	if (action === 'micatro-replay-put') {
		const code = String(body.code || '');
		if (code.length > MICATRO_REPLAY_MAX) return json({ error: 'replay too large', max: MICATRO_REPLAY_MAX }, 413);
		if (!/^[GR]1\.[A-Za-z0-9_-]+$/.test(code)) return json({ error: 'bad replay' }, 400);
		const text = await unpackCapped(code, MICATRO_REPLAY_UNPACKED);
		let recipe = null;
		try { recipe = text ? JSON.parse(text) : null; } catch { recipe = null; }
		if (!recipe || typeof recipe !== 'object' || Array.isArray(recipe) || typeof recipe.v !== 'number' || typeof recipe.seed !== 'string' || !recipe.seed
			|| !Array.isArray(recipe.actions) || !recipe.actions.every(a => a && typeof a === 'object' && !Array.isArray(a) && typeof a.type === 'string')
			// version pins (optional: older recipes have none) must be well-formed
			|| (recipe.modVersions !== undefined && !cleanModVersions(recipe.modVersions, false))
			|| (recipe.engineRev !== undefined && !(Number.isInteger(recipe.engineRev) && recipe.engineRev >= 0 && recipe.engineRev <= 1e6))
			// a Multiplayer match's config + its display part (validPvpRecipe)
			|| !validPvpRecipe(recipe)) return json({ error: 'not a run recipe' }, 400);
		if (recipe.actions.length > MICATRO_REPLAY_ACTIONS) return json({ error: 'too many actions', max: MICATRO_REPLAY_ACTIONS }, 413);
		const meta = cleanReplayMeta(body.meta);
		let id = null, kept = false;
		const want = String(body.id || '');
		if (REPLAY_ID_RE.test(want)) {
			const prev = await store.get('mreplay:' + want);
			if (prev && prev.by === username) { id = want; kept = prev.keep === true; } // only your own replay is extended in place (still kept, if it was)
		}
		if (!id) for (let i = 0; i < 8; i++) { id = randomBytes(4).toString('hex'); if (!(await store.get('mreplay:' + id))) break; }
		const when = Date.now();
		await store.setJSON('mreplay:' + id, { code, meta, by: username, when, ...(kept ? { keep: true } : {}) });
		await replayLibAdd(store, username, 'micatro', id, meta.pvp ? 'Micatro PvP' : 'Micatro · Ante ' + (meta.ante || 1) + (meta.won ? ' · won' : '') + (meta.endless ? ' · Endless' : ''), when);
		return json({ ok: true, id });
	}

	// upload a finished POCKET ENHANCED match's replay -> its id (spectators of the match get it at the end; a short link).
	// {code, meta}: the packed recipe {v, config: {seed, players: [...]}, actions: [...] <= 6000} (pocketenhanced/js/save.js
	// recipeOf), checked for shape only: the viewer re-plays it with the engine and refuses one it cannot rebuild.
	if (action === 'pocket-replay-put') {
		const code = String(body.code || '');
		if (code.length > POCKET_REPLAY_MAX) return json({ error: 'replay too large', max: POCKET_REPLAY_MAX }, 413);
		if (!/^[GR]1\.[A-Za-z0-9_-]+$/.test(code)) return json({ error: 'bad replay' }, 400);
		const text = await unpackCapped(code, POCKET_REPLAY_UNPACKED);
		let recipe = null;
		try { recipe = text ? JSON.parse(text) : null; } catch { recipe = null; }
		if (!recipe || typeof recipe !== 'object' || Array.isArray(recipe) || typeof recipe.v !== 'number' || !recipe.config || typeof recipe.config !== 'object' || Array.isArray(recipe.config)
			|| !Array.isArray(recipe.config.players) || recipe.config.players.length < 2 || recipe.config.players.length > 4
			|| !Array.isArray(recipe.actions) || recipe.actions.length > 6000 || !recipe.actions.every(a => a && typeof a === 'object' && !Array.isArray(a))) return json({ error: 'not a match recipe' }, 400);
		const m = body.meta && typeof body.meta === 'object' && !Array.isArray(body.meta) ? body.meta : {}, str = (v, n) => String(v ?? '').replace(/[\u0000-\u001f<>]/g, '').slice(0, n).trim();
		const meta = { kind: str(m.kind, 40), players: (Array.isArray(m.players) ? m.players : []).slice(0, 4).map(p => ({ name: str(p && p.name, 24), points: Math.max(0, Math.min(99, Math.floor(+(p && p.points)) || 0)) })), winner: str(m.winner, 24), turns: Math.max(0, Math.min(9999, Math.floor(+m.turns) || 0)) };
		let id = null;
		for (let i = 0; i < 8; i++) { id = randomBytes(4).toString('hex'); if (!(await store.get('pkreplay:' + id))) break; }
		const when = Date.now();
		await store.setJSON('pkreplay:' + id, { code, meta, by: username, when });
		await replayLibAdd(store, username, 'pocket', id, 'Pocket Enhanced' + (meta.kind ? ' · ' + meta.kind : '') + (meta.players.length ? ' · ' + meta.players.map((p) => p.name).filter(Boolean).join(' vs ') : ''), when);
		return json({ ok: true, id });
	}

	// upload a finished OVERWORLD battle's replay (overworld/ow_battletape.js): a packed tape {v, frames: [{t, s}] <= 3000}
	// of what the screen showed, step by step -> its id. Checked for shape; the viewer only draws it.
	if (action === 'owreplay-put') {
		const code = String(body.code || '');
		if (code.length > OW_REPLAY_MAX) return json({ error: 'replay too large', max: OW_REPLAY_MAX }, 413);
		if (!/^[GR]1\.[A-Za-z0-9_-]+$/.test(code)) return json({ error: 'bad replay' }, 400);
		const text = await unpackCapped(code, OW_REPLAY_UNPACKED);
		let tape = null;
		try { tape = text ? JSON.parse(text) : null; } catch { tape = null; }
		if (!tape || typeof tape !== 'object' || Array.isArray(tape) || !Array.isArray(tape.frames) || tape.frames.length < 1 || tape.frames.length > 3000
			|| !tape.frames.every(f => f && typeof f === 'object' && Number.isFinite(f.t) && (f.s === null || (typeof f.s === 'object' && !Array.isArray(f.s))))) return json({ error: 'not a battle tape' }, 400);
		const m = body.meta && typeof body.meta === 'object' && !Array.isArray(body.meta) ? body.meta : {}, str = (v, n) => String(v ?? '').replace(/[\u0000-\u001f<>]/g, '').slice(0, n).trim();
		const meta = { label: str(m.label, 48), kind: str(m.kind, 16) };
		let id = null;
		for (let i = 0; i < 8; i++) { id = randomBytes(4).toString('hex'); if (!(await store.get('owreplay:' + id))) break; }
		const when = Date.now();
		await store.setJSON('owreplay:' + id, { code, meta, by: username, when });
		await replayLibAdd(store, username, meta.kind === 'journey' ? 'journey' : 'overworld', id, meta.label || (meta.kind === 'journey' ? 'Overworld journey' : 'Overworld battle'), when);
		return json({ ok: true, id });
	}

	// a run's "super replay": an ORDERED playlist of tape ids already uploaded by
	// replay-put, so a whole cleared run watches as one chained sitting. Stores only
	// the ids + a little display meta — the tapes themselves are untouched, and both
	// expire on the same 30-day sweep.
	if (action === 'replay-playlist-put') {
		const raw = Array.isArray(body.ids) ? body.ids : [];
		const ids = raw.map(String).filter(x => /^[a-f0-9]{8,20}$/.test(x)).slice(0, 40); // a 12-win run is ~14 fights
		if (!ids.length) return json({ error: 'bad playlist' }, 400);
		const m = (body.meta && typeof body.meta === 'object' && !Array.isArray(body.meta)) ? body.meta : {};
		const meta = { // allow-list: this is rendered in a public viewer
			mode: String(m.mode || '').slice(0, 24),
			hero: String(m.hero || '').slice(0, 48),
			wins: Number(m.wins) || 0,
			losses: Number(m.losses) || 0,
			labels: Array.isArray(m.labels) ? m.labels.slice(0, 40).map(x => String(x).slice(0, 48)) : [],
		};
		let id;
		for (let i = 0; i < 8; i++) { id = randomBytes(4).toString('hex'); if (!(await store.get('rplaylist:' + id))) break; }
		await store.setJSON('rplaylist:' + id, { ids, meta, by: username, when: Date.now() });
		return json({ id });
	}

	// ---------- friends & presence ----------
	if (action === 'add-friend') {
		// add by username (accounts are keyed by lowercased name) or friend code
		let other;
		const uname = String(body.username || '').trim().toLowerCase();
		if (uname) {
			if (uname === username) return json({ error: "that's your own account" }, 400);
			if (!(await store.get(uname))) return json({ error: 'no player with that username' }, 404);
			other = uname;
		} else {
			const code = String(body.code || '').toUpperCase().trim();
			if (!/^[A-Z]{6}$/.test(code)) return json({ error: 'friend codes are 6 capital letters' }, 400);
			if (code === user.friendCode) return json({ error: "that's your own code" }, 400);
			other = await store.get('code:' + code);
			if (!other || other === username) return json({ error: 'no player has that code' }, 404);
		}
		if (!user.friends.includes(other)) user.friends.push(other);
		const ou = await store.get(other);
		if (ou) {
			if (!Array.isArray(ou.friends)) ou.friends = [];
			if (!ou.friends.includes(username)) { ou.friends.push(username); await store.setJSON(other, ou); }
		}
		await store.setJSON(username, user);
		return json({ added: other, state: publicState(user, username) });
	}

	if (action === 'remove-friend') {
		const who = String(body.username || '');
		user.friends = user.friends.filter(f => f !== who);
		const ou = await store.get(who);
		if (ou?.friends) { ou.friends = ou.friends.filter(f => f !== username); await store.setJSON(who, ou); }
		await store.setJSON(username, user);
		return json({ state: publicState(user, username) });
	}

	// lightweight presence ping while roaming; written to its own blob so the
	// account blob isn't rewritten every second
	//
	// While a friend shares the map the overworld sends `trail` (the last <= 48 tiles it stepped on, oldest first) and
	// `step` (the number of the newest), so the friend's ghost walks the real path between its ~1.5 s beats; and
	// `withFriends: true` answers with the friends list too (the `friends` answer), which makes a co-located tick ONE
	// request instead of a heartbeat plus a poll (overworld/ow_pvp.js coPresenceTick).
	if (action === 'heartbeat') {
		const hbNow = Date.now(), hbStatus = String(body.status || 'roaming').slice(0, 32), hbRegion = String(body.region || '').slice(0, 48);
		// (go-live alerts: what they were before this beat — a read only when this isolate hasn't just seen them live)
		const hbOld = await oldPresenceFor(store, username, hbNow);
		const trail = Array.isArray(body.trail) && Number.isInteger(body.step) && body.step >= 0
			? body.trail.slice(-48).filter(t => Array.isArray(t) && Number.isInteger(t[0]) && Number.isInteger(t[1]) && Math.abs(t[0]) < 4096 && Math.abs(t[1]) < 4096).map(t => [t[0], t[1]])
			: null;
		await store.setJSON('presence:' + username, {
			name: username,
			map: String(body.map || '').slice(0, 64), x: +body.x || 0, y: +body.y || 0,
			facing: String(body.facing || 'down').slice(0, 16),
			status: hbStatus,
			region: hbRegion,
			...(trail && trail.length && trail.length === Math.min(body.trail.length, 48) ? { trail, step: body.step } : {}),
			lastSeen: hbNow,
		});
		await goLiveCheck(store, user, username, hbOld, hbStatus, hbRegion, hbNow);
		if (body.withFriends) return json({ ok: true, friends: await friendsWithPresence(), friendCode: user.friendCode });
		return json({ ok: true });
	}

	// friends list with live presence (online + where they are). All blob reads go
	// in parallel — sequential strong-consistency reads made this the slowest call
	// in the presence loop and stretched ghost-update latency
	if (action === 'friends') return json({ friends: await friendsWithPresence(), friendCode: user.friendCode });
	async function friendsWithPresence() {
		const mnow = msurvNow();
		const list = await Promise.all(user.friends.map(async (f) => {
			const [fu, p0, ml] = await Promise.all([store.get(f), store.get('presence:' + f), msurvLiveOf(store, f, mnow)]);
			// MicaSurvivor (M5 batch 12c): a friend in a MicaSurvivor run (its beacon) is online and watchable, even
			// when an unwatched solo run has written no presence for a while
			const p = ml ? { x: 0, y: 0, facing: 'down', ...(p0 || {}), lastSeen: Date.now(), status: 'micasurvivor:run', region: ml.label || 'MicaSurvivor', map: (p0 && p0.map) || '' } : p0;
			const online = p && Date.now() - p.lastSeen < ONLINE_MS;
			return {
				username: f, friendCode: fu?.friendCode || '',
				online: !!online,
				map: online ? p.map : null, x: online ? p.x : 0, y: online ? p.y : 0,
				facing: online ? p.facing : 'down',
				status: online ? p.status : 'offline',
				region: online ? p.region : '',
				...(online && Array.isArray(p.trail) ? { trail: p.trail, step: p.step } : {}),   // (see heartbeat)
			};
		}));
		return list;
	}

	// go-live alerts (goLiveCheck): what the player asked to be told about. get -> {all, friends: [names]} (`friends`: the
	// friends who alert, whichever way it is kept). set {all: bool} turns "every friend" on/off; {friend, on} one friend —
	// only a friend (friendship is mutual) can be named, so nobody else's going live ever reaches you.
	if (action === 'golive-get' || action === 'golive-set') {
		const myF = Array.isArray(user.friends) ? user.friends : [];
		const KEY = 'golive:' + username;
		const view = (a) => ({ all: !!a.all, friends: myF.filter(f => a.all ? !a.mute.includes(f) : a.friends.includes(f)) });
		const norm = (v) => ({ all: !!(v && v.all), friends: (v && Array.isArray(v.friends) ? v.friends : []).filter(f => myF.includes(f)), mute: (v && Array.isArray(v.mute) ? v.mute : []).filter(f => myF.includes(f)) });
		if (action === 'golive-get') return json(view(norm(await store.get(KEY))));
		for (let i = 0; i < 4; i++) {
			const cur = await store.getWithLength(KEY);
			const a = norm(cur.value);
			if (typeof body.all === 'boolean') { a.all = body.all; a.mute = []; if (!body.all) a.friends = []; }
			else {
				const f = String(body.friend || '').trim().toLowerCase();
				if (!f || f === username || !myF.includes(f)) return json({ error: 'not your friend' }, 403);
				const on = body.on !== false;
				if (a.all) a.mute = on ? a.mute.filter(x => x !== f) : [...new Set([...a.mute, f])];
				else a.friends = on ? [...new Set([...a.friends, f])] : a.friends.filter(x => x !== f);
			}
			const next = a.all || a.friends.length ? { all: a.all, friends: a.friends.slice(0, 500), mute: a.mute.slice(0, 500) } : null;
			if (next === null && cur.n == null) return json(view(a));
			if (await store.setIfLength(KEY, next, cur.n)) return json(view(a));
		}
		return json({ error: 'busy, try again' }, 409);
	}

	// a single friend's live presence (for visiting / spectating)
	if (action === 'presence') {
		const who = String(body.username || '');
		if (!user.friends.includes(who)) return json({ error: 'not your friend' }, 403);
		const p = await store.get('presence:' + who);
		const online = p && Date.now() - p.lastSeen < ONLINE_MS;
		return json({ presence: online ? p : null });
	}

	// ---------- card-game spectation (state broadcast) ----------
	const CARDSTATE_MS = 20_000; // a snapshot older than 20s is treated as done
	// a participant who hasn't polled/published in this long is treated as gone;
	// their opponent wins by abandonment. Polling itself is the liveness signal.
	// (overridable so tests don't have to wait the full window)
	const ABANDON_MS = +process.env.MP_ABANDON_MS || 18_000;

	// the player in a dungeon run / card battle publishes a board snapshot here
	// every ~1.2s; it doubles as a presence ping so friends see them "in a run"
	if (action === 'publish-cardstate') {
		const csMode = String(body.mode || 'battle').slice(0, 24), csLabel = String(body.label || '').slice(0, 48);
		const now = Date.now();
		const watcherNames = (await listWatchers(store, username, now)).slice(0, SPEC_CAP); // who is watching right now
		const watchers = watcherNames.length;
		// (spectator bets, stage 2: the run / fight / match this is, how far it has got, and a run's result: server/bets.mjs)
		const csBet = body.bet ? bets.cleanReport(body.bet, ((await store.get('cardstate:' + username)) || {}).bet, msurvNow(), { mode: csMode }) : null;
		await store.setJSON('cardstate:' + username, {
			...(csBet ? { bet: csBet } : {}),
			snapshot: body.snapshot || null,
			mode: csMode,
			label: csLabel,
			room: 'u:' + username, // spectators join the runner's chat room
			seq: +body.seq || 0,
			ts: now,
			over: !!body.over, winner: body.winner ?? null, // so spectators see GAME OVER instantly, not via staleness
			watchers, watcherNames,
		});
		const csOld = await oldPresenceFor(store, username, now);   // (go-live alerts)
		await store.setJSON('presence:' + username, {
			name: username, map: '', x: 0, y: 0, facing: 'down',
			status: 'card:' + csMode,
			region: csLabel,
			lastSeen: Date.now(),
		});
		await goLiveCheck(store, user, username, csOld, 'card:' + csMode, csLabel, now);
		// (the stars friends have riding on it, for the player's badge; a run's reported result settles its bets. A fight's
		// `over` is not a run's end: only bet.res is, so that is what goes in as `over`)
		const csRiding = csBet ? await bets.onPublish('cards', username, csBet, !!csBet.res, csBet.res === 'win').catch(() => null) : null;
		return json({ ok: true, watchers, watcherNames, ...(csRiding ? { riding: csRiding.riding, bettors: csRiding.bettors } : {}) });
	}

	// a friend reads the latest snapshot to render read-only
	if (action === 'cardstate') {
		const who = String(body.username || '');
		if (!user.friends.includes(who)) return json({ error: 'not your friend' }, 403);
		const cs = await store.get('cardstate:' + who);
		if (!cs || Date.now() - cs.ts > CARDSTATE_MS) return json({ snapshot: null });
		// cap the game at SPEC_CAP concurrent spectators — a NEW viewer is turned away
		// when it's full; someone already watching (fresh heartbeat) always gets back in
		const now = Date.now();
		const watching = await gameWatchers(store, cs, who, now);
		if (!watching.includes(username) && watching.length >= SPEC_CAP) return json({ snapshot: null, full: true, max: SPEC_CAP }, 403);
		await store.setJSON('spec:' + who + ':' + username, now); // heartbeat: I'm watching `who`
		// live watcher count is free here (already scanned for the cap), fresher than the stored one
		const watchers = watching.length, watcherNames = watching.slice(0, SPEC_CAP);
		// DELTA: if the spectator already has this seq, skip re-sending the (up-to-2MB)
		// snapshot — just ack + the fresh watcher list. Spectators poll every 1s but the
		// board changes far less often, so this eliminates most of the bandwidth.
		if (body.seq != null && +body.seq === (cs.seq | 0)) {
			// carry over/winner even on an unchanged poll so game-over isn't missed
			return json({ unchanged: true, seq: cs.seq, room: cs.room, mode: cs.mode, label: cs.label, over: !!cs.over, winner: cs.winner ?? null, watchers, watcherNames });
		}
		return json({ ...cs, watchers, watcherNames });
	}

	// a BATTLE FRONTIER run publishes a board snapshot here every ~1.2s so friends can
	// spectate it (mirrors publish-cardstate). Unlike the card runs — which live on their
	// own page — a Frontier run is inside the overworld, whose heartbeat owns presence, so
	// this does NOT write presence (the heartbeat sets `factory:<label>` itself).
	//
	// KEEP-ALIVE (`keep: true`, no snapshot): while nobody watches, the runner sends only one of these every ~10 s
	// instead of a snapshot every 1.2 s. It keeps the row fresh (so the battle stays on friends' live lists and a
	// watcher who arrives finds it), keeps the LAST board it was sent (a new watcher's first factory-state gets that
	// at once), and returns the watcher count, which is how the runner learns to switch to the full cadence.
	if (action === 'publish-factory') {
		const now = Date.now();
		const watcherNames = (await listWatchers(store, username, now)).slice(0, SPEC_CAP);
		const watchers = watcherNames.length;
		const keep = !!body.keep && body.snapshot == null && !body.over;
		const prev = keep ? await store.get('factorystate:' + username) : null;
		const kept = prev && !prev.over && prev.snapshot ? prev : null;   // (a finished battle's board is not carried into the next)
		await store.setJSON('factorystate:' + username, {
			snapshot: kept ? kept.snapshot : (body.snapshot || null),
			label: String(body.label || '').slice(0, 48),
			room: 'u:' + username, // spectators join the runner's chat room
			seq: kept ? (kept.seq | 0) : (+body.seq || 0),
			ts: now,
			over: !!body.over,
			...(body.over && REPLAY_ID_RE.test(String(body.replay ?? '')) ? { replay: String(body.replay) } : {}),   // (a battle that ended: its replay, for the friends who watched)
			watchers, watcherNames,
		});
		// (spectator bets, stage 3: this battle or Frontier run as a bet report; the stars riding on it, for the player's badge)
		const owRiding = body.bet ? await owBetPublish(body.bet, watchers).catch(() => null) : null;
		return json({ ok: true, watchers, watcherNames, ...(owRiding ? { riding: owRiding.riding, bettors: owRiding.bettors } : {}) });
	}

	// a friend reads the latest Frontier snapshot to render read-only
	if (action === 'factory-state') {
		const who = String(body.username || '');
		if (!user.friends.includes(who)) return json({ error: 'not your friend' }, 403);
		const fs = await store.get('factorystate:' + who);
		if (!fs || Date.now() - fs.ts > CARDSTATE_MS) return json({ snapshot: null });
		const now = Date.now();
		const watching = await gameWatchers(store, fs, who, now); // cap concurrent spectators
		if (!watching.includes(username) && watching.length >= SPEC_CAP) return json({ snapshot: null, full: true, max: SPEC_CAP }, 403);
		await store.setJSON('spec:' + who + ':' + username, now); // heartbeat: I'm watching `who`
		const watchers = watching.length, watcherNames = watching.slice(0, SPEC_CAP);
		if (body.seq != null && +body.seq === (fs.seq | 0)) {
			return json({ unchanged: true, seq: fs.seq, room: fs.room, label: fs.label, over: !!fs.over, ...(fs.replay ? { replay: fs.replay } : {}), watchers, watcherNames });
		}
		return json({ ...fs, watchers, watcherNames });
	}

	// OVERWORLD LIVE FOLLOW (overworld/ow_worldcast.js -> ow_follow.js, /overworld/?follow=<user>): a friend watches
	// someone explore, read-only, the camera on them, their battles shown as they happen. It costs ~nothing while nobody
	// follows: the player's page calls publish-world WITHOUT a snapshot every ~10 s (a watcher check: reads only), and
	// WITH one (~1/s, only when it changed, else a keep-alive every ~4 s) while a friend follows; the snapshot row is
	// written only while a friend's heartbeat is fresh. Presence (map/x/y from the heartbeat) stays the heartbeat's own.
	//   worldstate:<user>   {snapshot: {map, name, x, y, f, surf?, bike?, scene?}, seq, ts, watchers, watcherNames}
	//   spec:<user>:<viewer> the follower's heartbeat (shared with the battle spectators: one watcher pool per player)
	if (action === 'publish-world') {
		const now = Date.now();
		const friends = Array.isArray(user.friends) ? user.friends : [];
		if (!friends.length) return json({ ok: true, watchers: 0, watcherNames: [], wrote: false });
		const hasSnap = body.snapshot != null;
		if (hasSnap && (typeof body.snapshot !== 'object' || Array.isArray(body.snapshot) || typeof body.snapshot.map !== 'string')) return json({ error: 'bad snapshot' }, 400);
		if (hasSnap && JSON.stringify(body.snapshot).length > WORLD_SNAPSHOT_MAX) return json({ error: 'snapshot too large', max: WORLD_SNAPSHOT_MAX }, 413);
		const watcherNames = (await listWatchers(store, username, now)).filter(w => friends.includes(w)).slice(0, SPEC_CAP);
		let wrote = false;
		if (hasSnap && watcherNames.length) {
			await store.setJSON('worldstate:' + username, { snapshot: body.snapshot, seq: Math.max(0, Math.floor(+body.seq) || 0), ts: now, watchers: watcherNames.length, watcherNames });
			wrote = true;
		}
		// (spectator bets, stage 3: a minigame with a yes / no, or a mail battle, as a bet report; the stars riding on it)
		const owRiding = body.bet ? await owBetPublish(body.bet, watcherNames.length).catch(() => null) : null;
		return json({ ok: true, watchers: watcherNames.length, watcherNames, wrote, ...(owRiding ? { riding: owRiding.riding, bettors: owRiding.bettors } : {}) });
	}

	// a friend follows: the latest world snapshot (by seq: unchanged -> no body), else where the last heartbeat put them.
	// Friends both ways; SPEC_CAP followers; the follower's heartbeat row is rewritten at most every SPEC_BEAT_MS.
	if (action === 'world-state') {
		const now = Date.now();
		const who = String(body.username || '').trim().toLowerCase();
		if (!who || who === username || !(user.friends || []).includes(who)) return json({ error: 'not your friend' }, 403);
		const them = await store.get(who);
		if (!them || !Array.isArray(them.friends) || !them.friends.includes(username)) return json({ error: 'not your friend' }, 403);
		const p = await store.get('presence:' + who);
		if (!p || now - p.lastSeen >= ONLINE_MS || !p.map) return json({ online: false, snapshot: null });
		const prefix = 'spec:' + who + ':';
		const rows = await store.list(prefix);
		const active = [];
		let mine = 0;
		for (const r of rows) { const name = r.key.slice(prefix.length), t = +r.value || 0; if (now - t < SPEC_WINDOW_MS) active.push(name); if (name === username) mine = t; }
		if (!active.includes(username) && active.length >= SPEC_CAP) return json({ online: true, snapshot: null, full: true, max: SPEC_CAP }, 403);
		if (now - mine >= SPEC_BEAT_MS) await store.setJSON(prefix + username, now);
		if (!active.includes(username)) active.push(username);
		const watchers = active.length, watcherNames = active.slice(0, SPEC_CAP);
		const presence = { map: p.map, x: p.x, y: p.y, facing: p.facing, status: p.status, region: p.region };
		const ws = await store.get('worldstate:' + who);
		if (!ws || now - (+ws.ts || 0) >= WORLD_STALE_MS) return json({ online: true, waiting: true, snapshot: null, presence, watchers, watcherNames });
		if (body.seq != null && +body.seq === (ws.seq | 0)) return json({ online: true, unchanged: true, seq: ws.seq, watchers, watcherNames });
		return json({ online: true, seq: ws.seq, snapshot: ws.snapshot, age: now - ws.ts, presence, watchers, watcherNames });
	}

	// a MICATRO run (/micatro/) publishes its view here so friends can watch. Unlike
	// cardstate (republished at a flat cadence), the client bumps `seq` ONLY when the
	// view changed and otherwise sends a snapshot-less keep-alive every ~10s; an
	// unchanged keep-alive skips the state-row write until the row nears staleness,
	// and the presence row is only rewritten when its status changed or it is aging.
	// SCOUNDREL (/scoundrel/, the dungeon solitaire) and PAIR OF PEARS (/pairofpears/, the memory card game) broadcast
	// their run the same way (SOLO_LIVE): publish-scoundrel writes 'scoundrelstate:<user>' and sets the presence status
	// 'scoundrel:<label>'; publish-pears writes 'pearsstate:<user>' and 'pears:<label>' (no PvP).
	if (action === 'publish-micatro' || soloGameOf(action, 'publish-', '')) {
		const solo = soloGameOf(action, 'publish-', '');
		const scd = !!solo, ROW = solo ? SOLO_LIVE[solo] : 'micatrostate:';
		const now = Date.now();
		const seq = Number.isFinite(+body.seq) ? Math.max(0, Math.floor(+body.seq)) : 0;
		const label = String(body.label || '').replace(/[\u0000-\u001f]/g, ' ').slice(0, 48).trim();
		const over = !!body.over, won = !!body.won;
		// (Micatro: a stored replay's id; a SOLO_LIVE game: its replay URL param, SOLO_REPLAY_RE)
		const replay = !over ? null : solo ? (soloReplayOk(solo, body.replay) ? body.replay : null) : REPLAY_ID_RE.test(String(body.replay ?? '')) ? String(body.replay) : null;
		const hasSnap = body.snapshot != null;
		if (hasSnap && JSON.stringify(body.snapshot).length > MICATRO_SNAPSHOT_MAX) return json({ error: 'snapshot too large', max: MICATRO_SNAPSHOT_MAX }, 413);
		const watcherNames = (await listWatchers(store, username, now)).slice(0, SPEC_CAP);
		const watchers = watcherNames.length;
		const prev = await store.get(ROW + username);
		const sameSeq = !!prev && prev.seq === seq;
		// (spectator bets: the game's instance, how far it has got and its result ride in this row: server/bets.mjs)
		const pvpRaw = !scd && /^[0-9a-f]{12}$/.test(String(body.pvp || '')) ? String(body.pvp) : '';
		const betRep = bets.cleanReport(body.bet, prev && prev.bet, msurvNow(), { pvp: pvpRaw });
		const unchanged = sameSeq && !hasSnap && !!prev.over === over && !!prev.won === won && prev.label === label && (prev.replay || null) === replay
			&& JSON.stringify(prev.bet || null) === JSON.stringify(betRep)
			&& (prev.watcherNames || []).join(',') === watcherNames.join(',') && now - prev.ts < MICATRO_REFRESH_MS;
		if (!unchanged) {
			await store.setJSON(ROW + username, {
				snapshot: hasSnap ? body.snapshot : (sameSeq ? prev.snapshot : null),
				label,
				room: 'u:' + username, // spectators read the runner's chat room
				seq, ts: now, over, won,
				watchers, watcherNames,
				...(replay ? { replay } : {}),
				...(betRep ? { bet: betRep } : {}),
			});
		}
		// presence: "playing Micatro" while live; a finished run goes back to plain online. A Multiplayer match
		// (body.pvp = its lobby id) says so: friends see "Micatro PvP" and Watch it the same way.
		const pvpId = !scd && /^[0-9a-f]{12}$/.test(String(body.pvp || '')) ? String(body.pvp) : '';
		const status = over ? '' : (solo ? solo + ':' + label : pvpId ? 'micatropvp:match:' + pvpId + ':' + label : 'micatro:' + label).slice(0, 96);
		const pres = await store.get('presence:' + username);
		if (!pres || pres.status !== status || pres.region !== label || now - (pres.lastSeen || 0) >= MICATRO_PRESENCE_MS) {
			await store.setJSON('presence:' + username, {
				name: username, map: '', x: 0, y: 0, facing: 'down',
				status, region: label,
				lastSeen: now,
			});
			await goLiveCheck(store, user, username, pres, status, label, now);   // (go-live alerts: only when presence changed)
		}
		// (the stars friends have riding on this game, for the player's badge; a reported result settles the bets)
		const riding = betRep ? await bets.onPublish(solo || 'micatro', username, betRep, over, won).catch(() => null) : null;
		// (`mark`: the progress that closes betting on this game, so the publisher stops reporting every step past it)
		return json({ ok: true, seq, watchers, watcherNames, wrote: !unchanged, ...(riding ? { riding: riding.riding, bettors: riding.bettors } : {}), ...(betRep ? { mark: BET_MARK[solo || 'micatro'] ?? 0 } : {}) });
	}

	// MICATRO custom decks (the deck editor): the player's saved decks, one row per player.
	// put {decks, rev}: replaces the list when `rev` matches the row's (else 409 + the current row, so a
	// second device merges instead of clobbering); writes exactly `micatrodecks:<username>`.
	if (action === 'micatro-decks-get') {
		const row = (await store.get('micatrodecks:' + username)) || { rev: 0, decks: [] };
		return json({ rev: row.rev || 0, decks: Array.isArray(row.decks) ? row.decks : [] });
	}
	if (action === 'micatro-decks-put') {
		if (!Array.isArray(body.decks)) return json({ error: 'decks must be a list' }, 400);
		if (body.decks.length > MICATRO_DECKS_MAX) return json({ error: `at most ${MICATRO_DECKS_MAX} decks`, max: MICATRO_DECKS_MAX }, 400);
		const decks = [], ids = new Set();
		for (const d of body.decks) {
			const id = String(d && d.id || '').slice(0, 40);
			const def = d && d.def;
			if (!/^[A-Za-z0-9_-]{1,40}$/.test(id) || ids.has(id) || !def || typeof def !== 'object' || Array.isArray(def)) return json({ error: 'bad deck entry' }, 400);
			const text = JSON.stringify(def);
			if (text.length > MICATRO_DECK_BYTES) return json({ error: 'deck too large', max: MICATRO_DECK_BYTES }, 413);
			ids.add(id);
			decks.push({ id, def: JSON.parse(text), updated: Math.max(0, Math.floor(+d.updated || 0)) || Date.now() });
		}
		if (JSON.stringify(decks).length > MICATRO_DECKS_BYTES) return json({ error: 'too much deck data', max: MICATRO_DECKS_BYTES }, 413);
		const key = 'micatrodecks:' + username;
		const prev = (await store.get(key)) || { rev: 0, decks: [] };
		if ((+body.rev || 0) !== (prev.rev || 0)) return json({ error: 'stale', rev: prev.rev || 0, decks: prev.decks || [] }, 409);
		const rev = (prev.rev || 0) + 1;
		await store.setJSON(key, { rev, decks, updated_at: Date.now() });
		return json({ ok: true, rev, count: decks.length });
	}

	// MICATRO win stickers (micatro/js/ui/stickers.js): exact key `micatro_stickers:<username>`, durable.
	// get -> {v:2, wins: {key: {cat: level}}, rev}. put {wins} (either form per key: {cat: level} or a flat
	// level = {win}) MERGES server-side: each key and category keeps max(stored, incoming), so a stale or racing
	// device never lowers or drops a sticker; written with compare-and-set on `rev` (re-merged on a lost race)
	// and only when something rose. -> {ok, wins (the merged map), rev, changed}. Both also return `revoked` (the
	// admin's revocations, normalized: {key: {cats, at}}) and `earned` (re-earn times for revoked keys); a put may
	// carry `earned` {key: {cat: ms}} for revoked keys (see MICATRO_STICKERS_MAX above).
	const storedStickers = (row) => {
		const out = Object.create(null);
		const had = row && row.wins && typeof row.wins === 'object' && !Array.isArray(row.wins) ? row.wins : {};
		for (const k of Object.keys(had)) {
			if (!MICATRO_STICKER_KEY_RE.test(k) || k === '__proto__') continue;
			const r = stickerRecord(had[k], true); // read leniently: a bad category is dropped, not the joker
			if (r) out[k] = r;
		}
		return out;
	};
	const allStakes = micatroAllStakes(username) ? { allStakes: true } : {};   // (MICATRO_ALL_STAKES: never from the body)
	if (action === 'micatro-stickers-get') {
		const row = await store.get('micatro_stickers:' + username);
		const revoked = stickerRevocations(row && row.revoked), earned = stickerEarned(row && row.earned, revoked);
		const wins = storedStickers(row);
		stripRevokedStickers(wins, revoked, earned);
		return json({ v: 2, wins: stickersFor(wins, stickerClientMax(body)), rev: (row && row.rev) || 0, revoked, earned, ...allStakes });
	}
	if (action === 'micatro-stickers-put') {
		const inc = body.wins;
		if (!inc || typeof inc !== 'object' || Array.isArray(inc)) return json({ error: 'wins must be an object' }, 400);
		if (JSON.stringify(inc).length > MICATRO_STICKERS_BYTES) return json({ error: 'too much sticker data', max: MICATRO_STICKERS_BYTES }, 413);
		const keys = Object.keys(inc);
		if (keys.length > MICATRO_STICKERS_MAX) return json({ error: `at most ${MICATRO_STICKERS_MAX} jokers`, max: MICATRO_STICKERS_MAX }, 413);
		const incoming = Object.create(null);
		for (const k of keys) {
			const r = MICATRO_STICKER_KEY_RE.test(k) && k !== '__proto__' ? stickerRecord(inc[k]) : null;
			if (!r) return json({ error: 'bad sticker entry' }, 400);
			incoming[k] = r;
		}
		const key = 'micatro_stickers:' + username;
		for (let attempt = 0; attempt < 5; attempt++) {
			const prev = await store.get(key);
			const rev = (prev && prev.rev) || 0;
			const merged = storedStickers(prev);
			const now = Date.now();
			const revoked = stickerRevocations(prev && prev.revoked), earned = stickerEarned(prev && prev.earned, revoked);
			const incEarned = stickerEarned(body.earned, revoked, now);
			// an older flat row is rewritten in the new form; a stored sticker the admin revoked is dropped
			const dropped = stripRevokedStickers(merged, revoked, earned);
			let changed = (!!prev && prev.v !== 2) || dropped > 0;
			for (const k of keys) {
				let cur = merged[k];
				for (const c of Object.keys(incoming[k])) {
					if (revoked[k] && revoked[k].cats.includes(c)) {
						// revoked: only a win earned after the revocation counts (its time is kept so it sticks)
						if (!stickerReEarned(revoked, incEarned, k, c)) continue;
						const t = incEarned[k][c];
						if (!(earned[k] && earned[k][c] >= t)) { (earned[k] || (earned[k] = {}))[c] = t; changed = true; }
					}
					if (!cur) cur = merged[k] = {};
					if (!(cur[c] >= incoming[k][c])) { cur[c] = incoming[k][c]; changed = true; }
				}
			}
			if (!changed) return json({ ok: true, wins: stickersFor(merged, stickerClientMax(body)), rev, changed: false, revoked, earned, ...allStakes });
			if (Object.keys(merged).length > MICATRO_STICKERS_MAX) return json({ error: `at most ${MICATRO_STICKERS_MAX} jokers`, max: MICATRO_STICKERS_MAX }, 413);
			const next = { v: 2, wins: merged, rev: rev + 1, updatedAt: now };
			if (prev && prev.revoked !== undefined) next.revoked = prev.revoked; // the admin's field, kept verbatim
			if (Object.keys(earned).length) next.earned = earned;
			if (await store.setIfRev(key, next, rev)) return json({ ok: true, wins: stickersFor(merged, stickerClientMax(body)), rev: rev + 1, changed: true, revoked, earned, ...allStakes });
		}
		return json({ error: 'busy, retry' }, 503); // five lost races in a row: the client retries
	}

	// MICATRO Nuzlocke / Monotype record + achievements (micatro/js/ui/progress.js): one row per player,
	// exactly `micatro_progress:<username>` = {rev, progress, updated_at}. put {progress} MERGES into the row so
	// nothing goes backwards (counts: max; types / achievements: union, earliest time kept) and returns the
	// merged record. Client-reported, like run scores. The write is a compare-and-set on rev (retried), so
	// two devices pushing at once can't lose each other's wins.
	// A record from before the per-type fields (monoStake / bothMono / bothStake) is backfilled at READ time from the
	// player's replays (micatroProgressFromRuns): returned merged, never written here (the client keeps it like any
	// other device's record, and its normal put max-merges it in).
	if (action === 'micatro-progress-get') {
		const row = await store.get('micatro_progress:' + username);
		let progress = mergeMicatroProgress(emptyMicatroProgress(), (row && row.progress) || {});
		if (micatroProgressNeedsBackfill(progress)) {
			try {
				const derived = micatroProgressFromRuns(await store.micatroReplayBadges(username));
				if (derived) progress = mergeMicatroProgress(progress, derived);
			} catch { /* the backfill is best-effort: the stored record still reads */ }
		}
		return json({ progress });
	}
	if (action === 'micatro-progress-put') {
		let text;
		try { text = JSON.stringify(body.progress); } catch { text = ''; }
		if (!text || text.length > MICATRO_PROGRESS_BYTES) return json({ error: 'progress too large', max: MICATRO_PROGRESS_BYTES }, 413);
		const inc = cleanMicatroProgress(body.progress);
		if (!inc) return json({ error: 'not a progress record' }, 400);
		const key = 'micatro_progress:' + username;
		for (let i = 0; i < 4; i++) {
			const row = await store.get(key);
			const prev = mergeMicatroProgress(emptyMicatroProgress(), (row && row.progress) || {});
			const merged = mergeMicatroProgress(prev, inc);
			if (JSON.stringify(merged) === JSON.stringify(prev) && row) return json({ ok: true, progress: merged, wrote: false });
			const rev = ((row && row.rev) || 0);
			if (await store.setIfRev(key, { rev: rev + 1, progress: merged, updated_at: Date.now() }, rev)) return json({ ok: true, progress: merged, wrote: true });
		}
		return json({ error: 'busy, retry' }, 409);
	}

	// MICATRO refused actions (a testing aid; client: micatro/js/refusedlog.js, sent by net.js sendRefused): the actions the
	// engine REFUSED (the recipe only keeps the ones that worked), so a tester's "it wouldn't let me" can be checked. Appended
	// to the player's own row refused:<username>:<YYYYMMDD> (UTC; the username from the verified token, never the body) as
	// {v, entries: [...]}, the last MICATRO_REFUSED.entries kept and the row under MICATRO_REFUSED.bytes. Each entry is
	// rebuilt from a whitelist of fields, clipped (no free-form blobs; nothing secret is ever sent). Every write is guarded
	// on the row's length (setIfLength), so two tabs appending never clobber each other. Swept after 30 days (GC_TABLE).
	// Read-only monitoring: SELECT key, value FROM mp_store WHERE key LIKE 'refused:<user>:%' (CLAUDE.md).
	if (action === 'micatro-refused') {
		const inc = body.entries;
		if (!Array.isArray(inc) || !inc.length) return json({ error: 'entries must be a non-empty list' }, 400);
		if (inc.length > MICATRO_REFUSED.batch) return json({ error: `at most ${MICATRO_REFUSED.batch} entries`, max: MICATRO_REFUSED.batch }, 413);
		const now = Date.now();
		const entries = inc.map((e) => refusedEntry(e, now)).filter(Boolean);
		if (!entries.length) return json({ error: 'no valid entries' }, 400);
		const d = new Date(now).toISOString().slice(0, 10).replace(/-/g, '');
		const key = 'refused:' + username + ':' + d;
		for (let attempt = 0; attempt < 8; attempt++) {
			if (attempt) await new Promise(r => setTimeout(r, Math.random() * 10 * attempt));
			const cur = await store.getWithLength(key);
			const had = cur.value && Array.isArray(cur.value.entries) ? cur.value.entries : [];
			let list = [...had, ...entries].slice(-MICATRO_REFUSED.entries);
			while (list.length > 1 && JSON.stringify(list).length > MICATRO_REFUSED.bytes) list = list.slice(Math.ceil(list.length / 10));
			if (await store.setIfLength(key, { v: 1, entries: list }, cur.n)) return json({ ok: true, count: list.length });
		}
		return json({ error: 'busy, retry' }, 409);
	}

	// MICATRO completed challenges (micatro/js/ui/challengesync.js): exact key `micatro_challenges:<username>`, durable.
	// get -> {done: {id: ts}, rev}. put {done} MERGES: the union of ids, each keeping its EARLIEST completion time, so
	// nothing is ever un-completed; written with compare-and-set on `rev` (re-merged on a lost race) and only when
	// something changed. Ids are checked by shape (the registry lives in the client: mods register their own).
	const storedChallenges = (row) => {
		const out = Object.create(null);
		const had = row && row.done && typeof row.done === 'object' && !Array.isArray(row.done) ? row.done : {};
		for (const k of Object.keys(had)) if (MICATRO_CHALLENGE_ID_RE.test(k) && k !== '__proto__' && Number.isInteger(had[k]) && had[k] > 0) out[k] = had[k];
		return out;
	};
	if (action === 'micatro-challenges-get') {
		const row = await store.get('micatro_challenges:' + username);
		return json({ done: storedChallenges(row), rev: (row && row.rev) || 0 });
	}
	if (action === 'micatro-challenges-put') {
		const inc = body.done;
		if (!inc || typeof inc !== 'object' || Array.isArray(inc)) return json({ error: 'done must be an object' }, 400);
		const ids = Object.keys(inc);
		if (ids.length > MICATRO_CHALLENGES_MAX) return json({ error: `at most ${MICATRO_CHALLENGES_MAX} challenges`, max: MICATRO_CHALLENGES_MAX }, 413);
		const now = Date.now();
		for (const id of ids) {
			const ts = inc[id];
			if (!MICATRO_CHALLENGE_ID_RE.test(id) || id === '__proto__' || !Number.isInteger(ts) || ts <= 0 || ts > now + 86_400_000) return json({ error: 'bad challenge entry' }, 400);
		}
		const key = 'micatro_challenges:' + username;
		for (let attempt = 0; attempt < 5; attempt++) {
			const prev = await store.get(key);
			const rev = (prev && prev.rev) || 0;
			const merged = storedChallenges(prev);
			let changed = false;
			for (const id of ids) if (!merged[id] || inc[id] < merged[id]) { merged[id] = inc[id]; changed = true; }
			if (!changed) return json({ ok: true, done: merged, rev, changed: false });
			if (Object.keys(merged).length > MICATRO_CHALLENGES_MAX) return json({ error: `at most ${MICATRO_CHALLENGES_MAX} challenges`, max: MICATRO_CHALLENGES_MAX }, 413);
			if (await store.setIfRev(key, { v: 1, done: merged, rev: rev + 1, updatedAt: now }, rev)) return json({ ok: true, done: merged, rev: rev + 1, changed: true });
		}
		return json({ error: 'busy, retry' }, 503);
	}

	// MICATRO in-progress run (micatro/js/ui/runsync.js): exact key `micatro_run:<username>`, durable, ONE active run.
	//   get -> {rev, run: {id, recipe, updatedAt, device, progress} | null, ended: [{id, actions, outcome, at}]}
	//   put {recipe, rev, device?, progress?, replace?, endless?} — compare-and-set on `rev` (the row's rev the client
	//       last saw; 0 = none). Refused (409, with the stored run's summary so the client can decide):
	//         'stale'  — the row changed since that rev (the client re-reads and retries if it is still ahead)
	//         'other'  — the account holds a DIFFERENT run (another seed/started) and `replace` doesn't name it:
	//                    a device never silently overwrites another's run (the player chooses)
	//         'behind' — the same run, but the stored copy has MORE actions (a further-along device wins)
	//         'ended'  — this run already finished (won / lost / abandoned) — a late put can't resurrect it; only a
	//                    WON run going on into Endless (`endless`, past the win's action count) reopens, and a run
	//                    another device REPLACED comes back only on the player's explicit choice (`restore`)
	//       Equal progress on the same run writes nothing (D1 writes are budgeted).
	//   clear {id, outcome} — the run finished: clears ONLY that run (a different stored run is left alone, 409
	//       'other'), and leaves a tombstone for it in `ended`.
	// The action count is the recipe's own (never the client's word); ante / round are display-only.
	const runSummary = (r) => (r ? { id: r.id, updatedAt: r.updatedAt || 0, device: r.device || null, progress: r.progress || null } : null);
	const runEnded = (row) => (row && Array.isArray(row.ended) ? row.ended.filter((e) => e && typeof e.id === 'string').slice(-MICATRO_RUN_ENDED) : []);
	if (action === 'micatro-run-get') {
		const row = await store.get('micatro_run:' + username);
		return json({ rev: (row && row.rev) || 0, run: (row && row.run) || null, ended: runEnded(row) });
	}
	if (action === 'micatro-run-put') {
		let text;
		try { text = JSON.stringify(body.recipe); } catch { text = ''; }
		if (!text) return json({ error: 'not a run recipe' }, 400);
		if (text.length > MICATRO_RUN_BYTES) return json({ error: 'run too large', max: MICATRO_RUN_BYTES }, 413);
		const recipe = body.recipe;
		if (!recipe || typeof recipe !== 'object' || Array.isArray(recipe) || typeof recipe.v !== 'number' || typeof recipe.seed !== 'string' || !/^[A-Za-z0-9_-]{1,32}$/.test(recipe.seed)
			|| (recipe.started !== undefined && !(Number.isInteger(recipe.started) && recipe.started >= 0 && recipe.started <= 1e13))
			|| !Array.isArray(recipe.actions) || !recipe.actions.every(a => a && typeof a === 'object' && !Array.isArray(a) && typeof a.type === 'string')
			|| (recipe.modVersions !== undefined && !cleanModVersions(recipe.modVersions, false))
			|| (recipe.engineRev !== undefined && !(Number.isInteger(recipe.engineRev) && recipe.engineRev >= 0 && recipe.engineRev <= 1e6))) return json({ error: 'not a run recipe' }, 400);
		if (recipe.actions.length > MICATRO_REPLAY_ACTIONS) return json({ error: 'too many actions', max: MICATRO_REPLAY_ACTIONS }, 413);
		const id = recipe.seed + ':' + (recipe.started || 0);
		const actions = recipe.actions.length;
		const int = (v, hi) => Math.max(0, Math.min(hi, Math.floor(Number(v)) || 0));
		const p = body.progress && typeof body.progress === 'object' ? body.progress : {};
		const progress = { ante: int(p.ante, 100000), round: int(p.round, 1000000), actions };
		const d = body.device && typeof body.device === 'object' ? body.device : {};
		const device = { id: /^[a-z0-9]{6,24}$/.test(String(d.id || '')) ? String(d.id) : '', label: String(d.label || '').replace(/[\u0000-\u001f<>]/g, '').slice(0, 24) };
		const key = 'micatro_run:' + username;
		const row = await store.get(key);
		const rev = (row && row.rev) || 0;
		const cur = (row && row.run) || null;
		let ended = runEnded(row);
		const tomb = ended.find((e) => e.id === id);
		// (a run another device REPLACED may come back only on the player's explicit choice: `restore`)
		const reopen = tomb && ((body.endless === true && tomb.outcome === 'won' && actions > (tomb.actions || 0)) || (body.restore === true && tomb.outcome === 'replaced'));
		if (tomb && !reopen) return json({ error: 'ended', rev, run: runSummary(cur), ended: tomb }, 409);
		if ((+body.rev || 0) !== rev) return json({ error: 'stale', rev, run: runSummary(cur) }, 409);
		if (cur && cur.id !== id && body.replace !== cur.id) return json({ error: 'other', rev, run: runSummary(cur) }, 409);
		if (cur && cur.id === id) {
			const had = (cur.progress && cur.progress.actions) || 0;
			if (actions < had) return json({ error: 'behind', rev, run: runSummary(cur) }, 409);
			if (actions === had) return json({ ok: true, rev, wrote: false, run: runSummary(cur) });
		}
		if (tomb) ended = ended.filter((e) => e.id !== id); // a won run going on into Endless
		// (a replaced run is remembered as ended too: its other device's late puts can't take the slot back)
		if (cur && cur.id !== id) ended = [...ended.filter((e) => e.id !== cur.id), { id: cur.id, actions: (cur.progress && cur.progress.actions) || 0, outcome: 'replaced', at: Date.now() }].slice(-MICATRO_RUN_ENDED);
		const run = { id, recipe, updatedAt: Date.now(), device, progress };
		if (!(await store.setIfRev(key, { v: 1, rev: rev + 1, run, ended, updatedAt: run.updatedAt }, rev))) {
			const now2 = await store.get(key);
			return json({ error: 'stale', rev: (now2 && now2.rev) || 0, run: runSummary(now2 && now2.run) }, 409);
		}
		return json({ ok: true, rev: rev + 1, wrote: true, run: runSummary(run) });
	}
	if (action === 'micatro-run-clear') {
		const id = String(body.id || '');
		if (!/^[A-Za-z0-9_-]{1,32}:\d{1,13}$/.test(id)) return json({ error: 'bad run id' }, 400);
		const outcome = MICATRO_RUN_OUTCOMES.includes(body.outcome) ? body.outcome : 'abandoned';
		const int = (v) => Math.max(0, Math.min(MICATRO_REPLAY_ACTIONS, Math.floor(Number(v)) || 0));
		const key = 'micatro_run:' + username;
		for (let attempt = 0; attempt < 5; attempt++) {
			const row = await store.get(key);
			const rev = (row && row.rev) || 0;
			const cur = (row && row.run) || null;
			if (cur && cur.id !== id) return json({ error: 'other', rev, run: runSummary(cur) }, 409);
			// (a device that fell BEHIND another in this run never clears the further-along copy)
			if (cur && int(body.actions) < ((cur.progress && cur.progress.actions) || 0)) return json({ error: 'behind', rev, run: runSummary(cur) }, 409);
			const ended = runEnded(row);
			const had = ended.find((e) => e.id === id);
			const at = Math.max(int(body.actions), (cur && cur.progress && cur.progress.actions) || 0);
			if (!cur && had && had.actions >= at && had.outcome === outcome) return json({ ok: true, rev, wrote: false });
			const next = [...ended.filter((e) => e.id !== id), { id, actions: at, outcome, at: Date.now() }].slice(-MICATRO_RUN_ENDED);
			if (await store.setIfRev(key, { v: 1, rev: rev + 1, run: null, ended: next, updatedAt: Date.now() }, rev)) return json({ ok: true, rev: rev + 1, wrote: true });
		}
		return json({ error: 'busy, retry' }, 503);
	}

	// MICASURVIVOR cloud save (micasurvivor/js/core/db.js, Magepunk mode). Exact key
	// `micasurvivor:<username>` only. get → {rev, save|null}. put {save, rev} writes iff the
	// stored rev equals `rev` (atomic setIfRev; 0 = no row yet) → {ok, rev}; otherwise 409
	// {error:'stale', rev, save} so the client merges with the stored save and retries.
	if (action === 'micasurvivor-save-get') {
		const row = await store.get('micasurvivor:' + username);
		return json({ rev: (row && row.rev) || 0, save: (row && row.save) || null });
	}
	// DESCENT's camp (descent/js/camp.js: the Codex, the adventurers at camp, the digger's fund and tunnels, the bests).
	// Exact key `ds:<username>:camp` only. get -> {rev, camp|null}. put {camp}: the camp is checked field by field
	// (cleanCamp; a newer format is refused and nothing is written), then MERGED into the stored one (mergeCamp: a union of
	// what was seen and freed, the further of the digging, the greater of each count), and written iff the row has not
	// changed meanwhile (setIfRev; one retry). So a put can add to a camp but never take from it. -> {ok, rev, camp} (merged).
	if (action === 'descent-camp-get') {
		const row = await store.get('ds:' + username + ':camp');
		return json({ rev: (row && row.rev) || 0, camp: (row && row.camp) || null });
	}
	if (action === 'descent-camp-put') {
		const mine = descentCleanCamp(body.camp);
		if (!mine) return json({ error: 'not a camp this server reads' }, 400);
		const key = 'ds:' + username + ':camp';
		for (let attempt = 0; attempt < 2; attempt++) {
			const row = await store.get(key), rev = (row && row.rev) || 0, theirs = row && descentCleanCamp(row.camp);
			if (row && row.camp && !theirs) return json({ error: 'the stored camp is of a newer format' }, 409);   // (never written over)
			const camp = theirs ? descentMergeCamp(mine, theirs) : mine;
			if (theirs && JSON.stringify(camp) === JSON.stringify(row.camp)) return json({ ok: true, rev, camp });   // nothing new: no write
			if (await store.setIfRev(key, { rev: rev + 1, camp, updated_at: Date.now() }, rev)) return json({ ok: true, rev: rev + 1, camp });
		}
		return json({ error: 'busy' }, 409);
	}

	// FLATLANDS' milestones (flatlands/js/marks.js): stars are paid for each ONCE PER ACCOUNT, whatever world or device
	// reaches it. Exact key `fl:<username>:marks` only. {marks: [keys]} -> {ok, marks: all the account has, added: those
	// of yours that were new}. The page pays stars only for `added`. Only real keys are kept; a put can add, never take.
	if (action === 'flatlands-marks') {
		const key = 'fl:' + username + ':marks';
		for (let attempt = 0; attempt < 2; attempt++) {
			const row = await store.get(key), rev = (row && row.rev) || 0, r = flatlandsAddMarks(row && row.marks, body.marks);
			if (!r.added.length) return json({ ok: true, marks: r.marks, added: [] });   // nothing new: no write
			// STARS ARE EARNED ON THE ACCOUNT (owner, 2026-12-10; server/starpay.mjs): the server pays each new milestone, once per
			// account (its run is the milestone itself), BEFORE it is written here as paid: a request that stops between the two
			// is asked again by the page, finds the milestone still new, and is paid nothing more for it.
			let paid = 0, wallet = null;
			for (const k of r.added) { const a = await starAward(store, username, 'flatlands', 'mark:' + k, FLATLANDS_MARKS[k].stars, Date.now()); if (!a) return json({ error: 'busy' }, 409); paid += a.paid; wallet = a.wallet; }
			if (await store.setIfRev(key, { rev: rev + 1, marks: r.marks, updated_at: Date.now() }, rev)) return json({ ok: true, marks: r.marks, added: r.added, paid, wallet });
		}
		return json({ error: 'busy' }, 409);
	}

	// FLATLANDS' world (flatlands/js/worldsave.js). Exact key `fl:<username>:world` only: {rev, world, prev}.
	// get -> {rev, world|null}. put {world, over?}: the world is checked field by field (cleanWorld: size, format), then kept
	// iff nothing is stored, or it is the SAME world further on, or it names the stored world as the one it replaces
	// (`over`); a replaced world stays one step back in `prev`. Otherwise nothing is written and the stored one is sent
	// back ({ok: false, kept: 'older' | 'other', world}). Every write is a compare-and-set on `rev` (one retry). A stored
	// world of a newer format is never written over. There is no clear: a world is never deleted, only replaced.
	if (action === 'flatlands-world-get') {
		const row = await store.get('fl:' + username + ':world');
		return json({ rev: (row && row.rev) || 0, world: (row && flatlandsCleanWorld(row.world)) || null });
	}
	if (action === 'flatlands-world-put') {
		const mine = flatlandsCleanWorld(body.world);
		if (!mine) return json({ error: 'not a world this server reads' }, 400);
		const key = 'fl:' + username + ':world';
		for (let attempt = 0; attempt < 2; attempt++) {
			const row = await store.get(key), rev = (row && row.rev) || 0, theirs = row && flatlandsCleanWorld(row.world);
			if (row && row.world && !theirs) return json({ error: 'the stored world is of a newer format' }, 409);   // (never written over)
			const what = flatlandsDecideWorld(theirs || null, mine, typeof body.over === 'string' ? body.over : '');
			if (what !== 'write') return json({ ok: what === 'same', kept: what, rev, world: what === 'same' ? null : theirs });
			const prev = theirs && theirs.id !== mine.id ? theirs : (row && row.prev) || null;
			if (await store.setIfRev(key, { rev: rev + 1, world: mine, prev, updated_at: Date.now() }, rev)) return json({ ok: true, kept: 'write', rev: rev + 1 });
		}
		return json({ error: 'busy' }, 409);
	}

	// B333PS SIMULATOR's career (b333ps/js/day.js). Exact key `b3:<username>:save` only: {rev, save, prev}.
	// get -> {rev, save|null}. put {save}: the save is read field by field (readSave); it is kept iff nothing is stored or
	// it is FURTHER ON than what is stored (more experience; then a later day), and what it replaces stays one step back
	// in `prev`. A save that is not further is not written, and the stored one is sent back ({ok: false, kept: 'further',
	// save}): another device has played on. Compare-and-set on `rev` (one retry). There is no clear.
	// THE LOCKER (server/b3locker.mjs) is on the same row: his things on the account, which the trade, bet and sell systems
	// hold from. A save put with a parcel (`posted`) puts it in the locker in the SAME write, once; the save is stored
	// without it. `took` (parcels the game brought to his door) clears them off the account, in the same write too.
	// b333ps-locker-take {id, items}: the game asks for things from the locker; they wait in `out[id]` until a save says
	// it took them (asked again with the same id, the same answer: a reply that was lost loses nothing).
	if (action === 'b333ps-save-get') {
		const row = await store.get('b3:' + username + ':save');
		return json({ rev: (row && row.rev) || 0, save: (row && b333psReadSave(row.save)) || null, locker: b3LockerView(b3CleanLocker(row && row.locker)) });
	}
	if (action === 'b333ps-locker-take') {
		const key = 'b3:' + username + ':save';
		for (let attempt = 0; attempt < 3; attempt++) {
			const row = await store.get(key), rev = (row && row.rev) || 0, L = b3CleanLocker(row && row.locker), had = !!L.out[String(body.id || '')], got = b3Take(L, body.id, body.items);
			if (!got.ok) return json({ error: got.why, locker: b3LockerView(L) }, 400);
			if (had) return json({ ok: true, id: body.id, items: got.items, locker: b3LockerView(L) });
			if (await store.setIfRev(key, { ...(row || { save: null, prev: null }), rev: rev + 1, locker: L, updated_at: Date.now() }, rev)) return json({ ok: true, id: body.id, items: got.items, locker: b3LockerView(L) });
		}
		return json({ error: 'busy' }, 409);
	}
	if (action === 'b333ps-save-put') {
		const mine = b333psReadSave(body.save);
		if (!mine) return json({ error: 'not a save this server reads' }, 400);
		const key = 'b3:' + username + ':save';
		for (let attempt = 0; attempt < 2; attempt++) {
			const row = await store.get(key), rev = (row && row.rev) || 0, theirs = row && b333psReadSave(row.save);
			if (row && row.save && !theirs) return json({ error: 'the stored save is of a newer format' }, 409);   // (never written over)
			// (as it is stored: the parcel has gone to the locker, and the parcels it took in are off the account)
			const L = b3CleanLocker(row && row.locker), keep = { ...mine, posted: { id: '', hold: [] }, took: [] };
			if (theirs && !b333psFurther(mine, theirs)) return json({ ok: JSON.stringify(theirs) === JSON.stringify(keep), kept: 'further', rev, save: theirs, locker: b3LockerView(L) });
			b3Post(L, mine.posted); b3Took(L, mine.took);
			if (await store.setIfRev(key, { rev: rev + 1, save: keep, prev: theirs || (row && row.prev) || null, ...(b3LockerEmpty(L) ? {} : { locker: L }), updated_at: Date.now() }, rev)) return json({ ok: true, kept: 'write', rev: rev + 1, locker: b3LockerView(L) });
		}
		return json({ error: 'busy' }, 409);
	}

	// DESCENT co-op rooms (see descent-coop-check above). create {char} -> {code, seat: 0, key}. join {code, char} -> {code, seat, key, host}:
	// a member who joins again gets the seat and ticket they had; a fifth is refused. Each write is a compare-and-set on `rev`.
	// A room is for one game (a room made before rooms said so is Descent's). Flatlands' rooms are the same rows, so the
	// relay checks their tickets the same way (descent-coop-check).
	const coopGame = (g) => (g === 'flatlands' ? 'flatlands' : g === 'b333ps' ? 'b333ps' : 'descent');
	// FLATLANDS co-op (Plans/FLATLANDS_PLAN.md stage 10): what a room's members hand each other before a session begins.
	// Exact keys only, and only for a member of the room:
	//   flcoop:<CODE>:c<seat>   {at, char}   that member's character (JSON text; the host's page checks it before it is let in)
	//   flcoop:<CODE>:start     {id, by, snap}   the world the session begins from (JSON text), made by the host's page;
	//                           `id` is the session's number (the relay's run seed), so a page takes the start of ITS session
	// put {code, what: 'char' | 'start', ...} -> {ok}.  get {code, what: 'chars'} -> {chars: [text | null, ...] by seat};
	// get {code, what: 'start'} -> {id, snap} ({id: null} when there is none).
	if (action === 'flatlands-coop-put' || action === 'flatlands-coop-get') {
		const code = String(body.code || '').trim().toUpperCase(), row = DESCENT_COOP_CODE.test(code) ? await store.get('dscoop:' + code) : null;
		const seat = row && Array.isArray(row.members) && coopGame(row.game) === 'flatlands' ? row.members.findIndex((m) => m.u === username) : -1;
		if (seat < 0) return json({ error: 'not a member of that room' }, 403);
		if (action === 'flatlands-coop-get') {
			if (body.what === 'chars') { const rows = await Promise.all(row.members.map((m, i) => store.get('flcoop:' + code + ':c' + i))); return json({ chars: rows.map((r) => (r && typeof r.char === 'string' ? r.char : null)) }); }
			if (body.what === 'start') { const r = await store.get('flcoop:' + code + ':start'); return json(r && typeof r.snap === 'string' ? { id: r.id, snap: r.snap, kept: Array.isArray(r.kept) ? r.kept : [] } : { id: null }); }
			return json({ error: 'what?' }, 400);
		}
		if (body.what === 'char') {
			if (typeof body.char !== 'string' || body.char.length > 40_000) return json({ error: 'not a character' }, 400);
			await store.setJSON('flcoop:' + code + ':c' + seat, { at: Date.now(), char: body.char });
			return json({ ok: true, seat });
		}
		if (body.what === 'start') {
			if (!Number.isInteger(body.id) || body.id < 0 || body.id > 0xffffffff || typeof body.snap !== 'string' || body.snap.length > 600_000) return json({ error: 'not a start' }, 400);
			const kept = Array.isArray(body.kept) ? body.kept.filter((n) => Number.isInteger(n) && n >= 0 && n < 4).slice(0, 4) : [];   // (the seats whose bodies came over from the session before: a guest joined one under way)
			await store.setJSON('flcoop:' + code + ':start', { id: body.id, by: seat, at: Date.now(), kept, snap: body.snap });
			return json({ ok: true });
		}
		return json({ error: 'what?' }, 400);
	}
	if (action === 'descent-coop-create') {
		for (let i = 0; i < 8; i++) {
			const code = descentCoopCode(), key = randomBytes(12).toString('hex');
			if (await store.get('dscoop:' + code)) continue;
			if (await store.setIfRev('dscoop:' + code, { rev: 1, host: username, at: Date.now(), game: coopGame(body.game), members: [{ u: username, key, char: descentCoopChar(body.char) }] }, 0)) return json({ ok: true, code, seat: 0, key, host: username });
		}
		return json({ error: 'busy' }, 409);
	}
	if (action === 'descent-coop-join') {
		const code = String(body.code || '').trim().toUpperCase();
		if (!DESCENT_COOP_CODE.test(code)) return json({ error: 'no such room' }, 404);
		for (let attempt = 0; attempt < 2; attempt++) {
			const row = await store.get('dscoop:' + code);
			if (!row || !Array.isArray(row.members)) return json({ error: 'no such room' }, 404);
			if (coopGame(row.game) !== coopGame(body.game)) return json({ error: 'that room is for another game', game: coopGame(row.game) }, 409);
			const at = row.members.findIndex((m) => m.u === username);
			if (at >= 0) return json({ ok: true, code, seat: at, key: row.members[at].key, host: row.host });
			if (row.members.length >= 4) return json({ error: 'the room is full' }, 409);
			const key = randomBytes(12).toString('hex'), rev = row.rev || 0;
			if (await store.setIfRev('dscoop:' + code, { ...row, rev: rev + 1, members: [...row.members, { u: username, key, char: descentCoopChar(body.char) }] }, rev)) return json({ ok: true, code, seat: row.members.length, key, host: row.host });
		}
		return json({ error: 'busy' }, 409);
	}

	// DESCENT's run in progress (descent/js/runsave.js). Exact key `ds:<username>:run` only: {rev, run, prev}.
	// get -> {rev, run|null}. put {run, over?}: the run is checked field by field (cleanRun: size, format), then kept iff
	// nothing is stored, or it is the SAME run further on, or it names the stored run as the one it replaces (`over`);
	// a replaced run stays one step back in `prev`. Otherwise nothing is written and the stored run is sent back
	// ({ok: false, kept: 'older' | 'other', run}). clear {id}: the run ended; only that very run is cleared.
	// Every write is a compare-and-set on `rev` (one retry). A stored run of a newer format is never written over.
	if (action === 'descent-run-get') {
		const row = await store.get('ds:' + username + ':run');
		return json({ rev: (row && row.rev) || 0, run: (row && descentCleanRun(row.run)) || null });
	}
	if (action === 'descent-run-put') {
		const mine = descentCleanRun(body.run);
		if (!mine) return json({ error: 'not a run this server reads' }, 400);
		const key = 'ds:' + username + ':run';
		for (let attempt = 0; attempt < 2; attempt++) {
			const row = await store.get(key), rev = (row && row.rev) || 0, theirs = row && descentCleanRun(row.run);
			if (row && row.run && !theirs) return json({ error: 'the stored run is of a newer format' }, 409);   // (never written over)
			const what = descentDecideRun(theirs || null, mine, typeof body.over === 'string' ? body.over : '');
			if (what !== 'write') return json({ ok: what === 'same', kept: what, rev, run: what === 'same' ? null : theirs });
			const prev = theirs && theirs.id !== mine.id ? theirs : (row && row.prev) || null;
			if (await store.setIfRev(key, { rev: rev + 1, run: mine, prev, updated_at: Date.now() }, rev)) return json({ ok: true, kept: 'write', rev: rev + 1 });
		}
		return json({ error: 'busy' }, 409);
	}
	if (action === 'descent-run-clear') {
		const id = typeof body.id === 'string' ? body.id : '', key = 'ds:' + username + ':run';
		for (let attempt = 0; attempt < 2; attempt++) {
			const row = await store.get(key), rev = (row && row.rev) || 0;
			if (!row || !row.run || !id || row.run.id !== id) return json({ ok: true, cleared: false });   // (another run, or none: left alone)
			if (await store.setIfRev(key, { rev: rev + 1, run: null, prev: row.prev || null, updated_at: Date.now() }, rev)) return json({ ok: true, cleared: true, rev: rev + 1 });
		}
		return json({ error: 'busy' }, 409);
	}

	if (action === 'micasurvivor-save-put') {
		const save = body.save;
		if (!save || typeof save !== 'object' || Array.isArray(save) || typeof save.v !== 'number'
			|| !save.owned || typeof save.owned !== 'object' || Array.isArray(save.owned)) return json({ error: 'not a save' }, 400);
		const text = JSON.stringify(save);
		if (text.length > MICASURVIVOR_SAVE_MAX) return json({ error: 'save too large', max: MICASURVIVOR_SAVE_MAX }, 413);
		const expect = Number.isInteger(body.rev) && body.rev >= 0 ? body.rev : -1;
		if (expect < 0) return json({ error: 'bad rev' }, 400);
		const key = 'micasurvivor:' + username;
		const rev = expect + 1;
		// (`th`: what the site's trades hold of this save's coins and tickets, server/trade.mjs. It is the server's note, kept beside the save across the game's writes; the rev guard covers a trade writing in between)
		const before = await store.get(key), th = before && before.th && typeof before.th === 'object' ? before.th : null;
		if (await store.setIfRev(key, { rev, save: JSON.parse(text), updated_at: Date.now(), ...(th ? { th } : {}) }, expect)) return json({ ok: true, rev });
		const cur = await store.get(key);
		return json({ error: 'stale', rev: (cur && cur.rev) || 0, save: (cur && cur.save) || null }, 409);
	}

	// MICASURVIVOR EXPEDITION save (DLC D0b; micasurvivor/js/expedition/save.js). Exact key `micasurvivorexp:<username>`
	// only (the base micasurvivor:<username> row is never read or written here). get -> {rev, save|null}. put {save, rev}:
	// a stale rev gets 409 {error:'stale', rev, save} (the client merges and retries); on the current rev the save is
	// MERGED into the stored one (max per counter, union per set) and written iff the rev still matches (setIfRev), so a
	// put can add progress but never take any away. -> {ok, rev, save} (the merged save).
	if (action === 'micasurvivor-exp-save-get') {
		const row = await store.get('micasurvivorexp:' + username);
		return json({ rev: (row && row.rev) || 0, save: (row && row.save) || null });
	}
	if (action === 'micasurvivor-exp-save-put') {
		const c = cleanMsurvExpSave(body.save);
		if (c.error) return json({ error: c.error, ...(c.max ? { max: c.max } : {}) }, 400);
		if (JSON.stringify(c.save).length > MSURV_EXP_SAVE_MAX) return json({ error: 'save too large', max: MSURV_EXP_SAVE_MAX }, 413);
		const expect = Number.isInteger(body.rev) && body.rev >= 0 ? body.rev : -1;
		if (expect < 0) return json({ error: 'bad rev' }, 400);
		const key = 'micasurvivorexp:' + username;
		const cur = await store.get(key);
		const curRev = (cur && cur.rev) || 0;
		if (curRev !== expect) return json({ error: 'stale', rev: curRev, save: (cur && cur.save) || null }, 409);
		const stored = cur && cur.save ? cleanMsurvExpSave(cur.save).save : null;
		const merged = stored ? mergeMsurvExpSave(stored, c.save) : c.save;
		if (JSON.stringify(merged).length > MSURV_EXP_SAVE_MAX) return json({ error: 'save too large', max: MSURV_EXP_SAVE_MAX }, 413);
		// (DLC D19: the union of two saves could pass the counter cap; refuse it, so the stored save always reads back clean and is
		//  never replaced by a put alone)
		if (Object.keys(merged.counters).length > MSURV_EXP_COUNTERS_MAX) return json({ error: 'too many counters', max: MSURV_EXP_COUNTERS_MAX }, 413);
		if (await store.setIfRev(key, { rev: expect + 1, save: merged, updated_at: Date.now() }, expect)) {
			const lg = await msurvExpLeagueBoard(store, username, user, merged);   // (DLC D13: the League board follows the saved League)
			return json({ ok: true, rev: expect + 1, save: merged, ...(lg.better ? { league: lg } : {}) });
		}
		const now = await store.get(key);
		return json({ error: 'stale', rev: (now && now.rev) || 0, save: (now && now.save) || null }, 409);
	}

	// POCKET ENHANCED ONLINE: lobbies by join code + the match referee (server/pocket_pvp.mjs, its header has the rows).
	// Anyone signed in may join with the code. The server holds the match and sends each player only their own view.
	// (the pack inbox is live; the card-trade actions in the same handler are not routed yet: they become the Pocket side of the site's one trading system)
	// SPECTATOR BETS (server/bets.mjs): bet-get {game, runner} the market(s) of a game being watched; bet-place {id, o, n, bid};
	// bet-mine: finish and settle this bettor's bets (a star sync does the same first, so a payout reaches the wallet it syncs);
	// bet-place may stake GOODS (body.goods, a trade offer's shape: sold to the bank at their star value); bet-deposit {bid,
	// cancel?}: the overworld's game (or the Inventory's hand-over) has taken the staked things out of its save (or never did)
	if (action === 'bet-get' || action === 'bet-place' || action === 'bet-mine' || action === 'bet-deposit') {
		const r = action === 'bet-get' ? await bets.get(username, user, String(body.game || ''), body.runner)
			: action === 'bet-place' ? await bets.place(username, user, body) : action === 'bet-deposit' ? await bets.deposit(username, user, body) : await bets.mine(username);
		const { status, ...out } = r;
		return json(out, status || 200);
	}
	if (action === 'stars-sync') { try { await bets.mine(username); } catch (e) { /* the bets settle on the next look */ } }
	if (action === 'stars-sync') return handleStars({ action, body, store, username, json, now: Date.now() });
	if (action === 'bubblebop-prefs') return handleBbprefs({ action, body, store, username, json, now: Date.now() });   /* (a player's Bubblebop Mods menu, on the account) */
	if (action === 'stars-earn' || action === 'stars-earned' || action === 'stars-seed') return handleStarpay({ action, body, store, username, json, now: Date.now(), sign, getStatic: env.MP_STATIC || (async (path) => { const u = new URL(path, req.url); let r = env.ASSETS ? await env.ASSETS.fetch(new Request(u)) : await fetch(u); if (r.status >= 300 && r.status < 400 && r.headers.get('location')) r = await fetch(new URL(r.headers.get('location'), u)); /* (the Pokemon data lives on its own Pages project: _redirects) */ if (!r.ok) throw new Error(path + ' ' + r.status); return r.text(); }) });   // (stars are earned on the account: server/starpay.mjs)
	if (action.startsWith('rpcol-')) return handleRpcol({ action, body, store, username, json, now: Date.now(), rnd: globalThis.__rpcolRnd || (() => randomBytes(4).readUInt32BE(0) / 4294967296) });   // (a painter's Rainbow Pets collection, on the account: server/rpcol.mjs)
	if (action.startsWith('pkinbox-')) return handlePktrade({ action, body, store, username, json, now: Date.now(), randomHex: (n) => randomBytes(n).toString('hex'), rnd: () => randomBytes(4).readUInt32BE(0) / 4294967296 });
	if (action.startsWith('pkdust-')) return handlePkdust({ action, body, store, username, json, now: Date.now() });   // (Pocket Enhanced: making printings with the account's dust, and breaking spare copies down)
	if (action === 'ptgauge-claim') return json(await ptgaugeClaim({ user, body, now: Date.now(), inboxCap: PACK_INBOX_CAP, accruePacks, save: u => store.setJSON(username, u) }));
	// (and Poketactica's figurine collection, `ptfig:<user>`: the same compare-and-set save)
	if (action.startsWith('pkcol-') || action.startsWith('pkdeck-') || action.startsWith('pksolo-') || action.startsWith('ptfig-')) return handlePkcol({ action, body, store, username, json, now: Date.now() });
	if (action === 'pkrank-get') return username ? json(await makeRank({ store, now: msurvNow() }).get(username)) : json({ error: 'not logged in' }, 401);
	if (action.startsWith('pkprof-')) return handlePkprof({ action, body, store, username, json, now: msurvNow() });   // (Pocket profiles: server/pocket_profile.mjs)
	if (action.startsWith('ptmap-')) return handlePtmap({ action, body, store, username, json, now: Date.now(), rnd: () => randomBytes(4).readUInt32BE(0) / 4294967296 });
	if (action.startsWith('ptpvp-')) return handlePtpvp({ action, body, store, username, json, now: msurvNow(), randomHex: (n) => randomBytes(n).toString('hex'), rnd: () => randomBytes(4).readUInt32BE(0) / 4294967296 });
	// Shadow Circuit's shadow teams (server/shadows.mjs)
	if (action.startsWith('shadows-')) return handleShadows({ action, body, store, username, json, now: Date.now(), rnd: () => randomBytes(4).readUInt32BE(0) / 4294967296 });
	if (action.startsWith('rpvp-')) return handleRpvp({ action, body, store, username, json, now: msurvNow(), randomHex: (n) => randomBytes(n).toString('hex'), rnd: () => randomBytes(4).readUInt32BE(0) / 4294967296 });
	if (action.startsWith('pkpvp-')) {
		return handlePkpvp({ action, body, store, user, username, json, now: msurvNow(), randomHex: (n) => randomBytes(n).toString('hex'), rnd: () => randomBytes(4).readUInt32BE(0) / 4294967296 });
	}

	// MICATRO MULTIPLAYER (PvP): lobbies by join code + the match referee (server/micatro_pvp.mjs, its header has the
	// rows). Anyone signed in may join with the code (owner D1); friends see a waiting lobby on their list (presence).
	if (action.startsWith('mtpvp-')) {
		// (globalThis.__msurvClock: the tests' injectable clock, shared with MicaSurvivor's lobby; never set live)
		const now = msurvNow();
		const presence = async (status, label) => {
			const pres = await store.get('presence:' + username);
			if (pres && pres.status === status && now - (pres.lastSeen || 0) < MTPVP.PRESENCE_MS) return;
			await store.setJSON('presence:' + username, { name: username, map: '', x: 0, y: 0, facing: 'down', status: status.slice(0, 64), region: label, lastSeen: now });
			await goLiveCheck(store, user, username, pres, status.slice(0, 64), label, now);   // (go-live alerts)
		};
		return handleMtpvp({ action, body, store, user, username, json, now, presence, randomHex: (n) => randomBytes(n).toString('hex'), rnd: () => randomBytes(4).readUInt32BE(0) / 4294967296 });
	}

	// MICASURVIVOR online co-op (M5 batch 12b): friends-only lobbies, WebRTC signalling and the
	// relay fallback (see the MSURV_* constants for the rows and their lives). Every row written
	// here is an EXACT key derived from the token's user and a lobby it belongs to.
	if (action.startsWith('msurv-')) {
		// (globalThis.__msurvClock: an injectable clock for the tests, which run this handler in-process; never set live)
		const now = typeof globalThis.__msurvClock === 'function' ? globalThis.__msurvClock() : Date.now();
		const myFriends = Array.isArray(user.friends) ? user.friends : [];
		const LKEY = id => 'msurvlobby:' + id;
		const SKEY = (id, who) => 'msurvsig:' + id + ':' + who;
		const RKEY = (id, who) => 'msurvrelay:' + id + ':' + who;
		const IKEY = (to, from) => 'msurvinv:' + to + ':' + from;
		const id = String(body.id || '');
		const okId = /^[0-9a-f]{12}$/.test(id);
		const NAME_RE = /^[a-z0-9_.-]{1,40}$/;
		const dexOf = v => { const d = Math.floor(+v); return (d >= 1 && d <= 1025) || MSURV_FORM_FAMILY.has(d) || MSURV_FAKEMON_FAMILY.has(d) ? d : 25; };   // (a forme or a fakemon showed as Pikachu in the lobby)
		const member = (lb, who) => lb.members.find(m => m.name === who) || null;
		const hostSeen = lb => (member(lb, lb.host) || {}).seen || 0;
		const live = lb => !!lb && now - hostSeen(lb) < (lb.start ? MSURV_RUN_IDLE_MS : MSURV_LOBBY_IDLE_MS);
		const view = lb => ({
			id: lb.id, host: lb.host, open: !!lb.open, v: lb.rev || 0,
			members: lb.members.map(m => ({ name: m.name, dex: m.dex, shiny: !!m.shiny, ready: m.name === lb.host || !!m.ready, ...(m.dst ? { dst: m.dst } : {}) })),
			start: lb.start || null,
			...(lb.cv ? { cv: lb.cv, opts: lb.opts || {} } : {}),   // (U2: the co-op version and the run's options)
			...(lb.cv && lb.dv == null ? { bmode: lb.bmode || 'normal' } : {}),   // (U2: a base lobby's mode)
			...(lb.dv != null ? { mode: lb.mode, dv: lb.dv } : {}),   // (DLC D0b: an Expedition lobby only)
			...(lb.dv == null && lb.rules ? { rules: lb.rules } : {}),   // (DLC D16: a base lobby's ruleset)
			...(lb.dv != null && lb.map ? { map: lb.map, diff: lb.diff } : {}),   // (DLC D11: its map and tier)
			...(lb.host === username ? { invited: Object.keys(lb.invited || {}).filter(n => now - lb.invited[n] < MSURV_INVITE_TTL_MS) } : {}),
		});
		// compare-and-set on the lobby's rev: fn(lb) edits lb in place and returns nothing, an
		// {error, status} to refuse, or false for "nothing to write". Retries a lost race.
		const mutate = async (fn) => {
			for (let i = 0; i < 6; i++) {
				const lb = await store.get(LKEY(id));
				if (!live(lb)) return { error: 'lobby closed', status: 404, closed: true };
				const r = fn(lb);
				if (r && r.error) return r;
				if (r === false) return { lb };
				// a waiting guest who stopped polling (tab closed without a goodbye) is dropped
				if (!lb.start) lb.members = lb.members.filter(m => m.name === lb.host || now - (m.seen || 0) < MSURV_MEMBER_IDLE_MS);
				const prev = lb.rev || 0;
				lb.rev = prev + 1; lb.ts = now;
				if (await store.setIfRev(LKEY(id), lb, prev)) return { lb };
			}
			return { error: 'busy, try again', status: 503 };
		};
		const fail = r => json({ error: r.error, ...(r.closed ? { closed: true } : {}), ...(r.who ? { who: r.who } : {}) }, r.status || 400);
		// the caller's lobby, for the signalling / relay actions: must be live and the caller in it
		const myLobby = async () => {
			if (!okId) return { error: 'bad lobby id', status: 400 };
			const lb = await store.get(LKEY(id));
			if (!live(lb)) return { error: 'lobby closed', status: 404, closed: true };
			if (!member(lb, username)) return { error: 'not in this lobby', status: 403, closed: true };
			return { lb };
		};
		// {name: [[seq, payload]...]} addressed to OTHER members only, within the caps
		const cleanWindow = (lb, to, maxEach, maxMsg) => {
			if (!to || typeof to !== 'object' || Array.isArray(to)) return { error: 'bad window', status: 400 };
			const out = {};
			for (const [who, list] of Object.entries(to)) {
				if (who === username || !member(lb, who)) return { error: 'not a member: ' + String(who).slice(0, 40), status: 403 };
				if (!Array.isArray(list) || list.length > maxEach) return { error: 'too many messages', max: maxEach, status: 400 };
				const ok = [];
				for (const e of list) {
					if (!Array.isArray(e) || e.length !== 2 || !Number.isSafeInteger(e[0]) || e[0] < 0) return { error: 'bad message', status: 400 };
					if (maxMsg && JSON.stringify(e[1]).length > maxMsg) return { error: 'message too large', max: maxMsg, status: 413 };
					ok.push(e);
				}
				if (ok.length) out[who] = ok;
			}
			return { out };
		};
		const sinceOf = (who) => { const s = body.since && Number(body.since[who]); return Number.isFinite(s) ? s : -1; };
		// the relay's daily minutes for a host (UTC day; a minute counts once)
		const BKEY = host => 'msurvrelaybudget:' + host + ':' + new Date(now).toISOString().slice(0, 10).replace(/-/g, '');
		const minute = Math.floor(now / 60_000);
		const budgetOf = async host => (await store.get(BKEY(host))) || { rev: 0, used: 0, last: -1 };
		const relayLeft = b => Math.max(0, MSURV_RELAY_DAILY_MIN - (b.used || 0));
		const budgetOut = b => (b.used || 0) >= MSURV_RELAY_DAILY_MIN && b.last !== minute;
		// count this minute (once, whoever writes first: compare-and-set, re-read on a lost race)
		const spendMinute = async host => {
			for (let i = 0; i < 5; i++) {
				const b = await budgetOf(host);
				if (b.last === minute) return true;
				if (budgetOut(b)) return false;
				if (await store.setIfRev(BKEY(host), { rev: (b.rev || 0) + 1, used: (b.used || 0) + 1, last: minute, updated_at: now }, b.rev || 0)) return true;
			}
			return true;   // (contended: someone else just counted this minute)
		};
		const BUDGET_ERR = { error: 'relay time used up for today', budget: true, max: MSURV_RELAY_DAILY_MIN };

		// ---- lobbies ----
		if (action === 'msurv-lobby-create') {
			// DLC D0b: an Expedition lobby carries its mode ('exp-…') and content version (dv), both or neither
			const exp = body.mode != null || body.dv != null;
			if (exp && (!MSURV_EXP_MODE_RE.test(String(body.mode)) || !msurvExpDvOk(body.dv))) return json({ error: 'bad Expedition mode or version' }, 400);
			// (DLC D16: a base lobby's ruleset, 1 = an old client's (no field), 2 = every move fires; allow-listed)
			const rules = msurvRulesOf(body.rules);
			if (!rules) return json({ error: 'bad rules', max: MSURV_RULES }, 400);
			// (U2: a U2 client's lobby: its co-op version and the run it plays, allow-listed)
			const cv = body.cv == null ? 0 : msurvCvOf(body.cv);
			if (body.cv != null && !cv) return json({ error: 'bad co-op version', max: MSURV_COOP_V }, 400);
			const cfg = cv ? msurvLobbyCfg(body.cfg, exp, body.mode) : null;
			if (cfg && cfg.error) return json({ error: cfg.error }, 400);
			const dst = msurvDstOf(body.dst);
			for (let i = 0; i < 4; i++) {
				const nid = randomBytes(6).toString('hex');
				const lb = { id: nid, host: username, open: true, rev: 1, at: now, ts: now, invited: {}, start: null,
					members: [{ name: username, dex: dexOf(body.dex), shiny: !!body.shiny, ready: true, seen: now }] };
				if (exp) { lb.mode = body.mode; lb.dv = body.dv; }   // (DLC D0b: an Expedition lobby; a base one has neither)
				else if (rules > 1) lb.rules = rules;                  // (DLC D16: a base lobby's ruleset; an old client's has none)
				// (DLC D11: and the map + tier everyone plays, allow-listed; optional, as a D0b client sends neither)
				if (exp && MSURV_EXP_MAPS.includes(body.map) && MSURV_EXP_DIFFS.includes(body.diff)) { lb.map = body.map; lb.diff = body.diff; }
				// (U2: a Dive lobby's route; the run's config and version)
				else if (exp && body.mode === 'exp-dive' && typeof body.map === 'string' && MSURV_DIVE_ROUTES.includes(body.map.slice(5)) && body.map.startsWith('dive:')) { lb.map = body.map; lb.diff = 'normal'; }
				if (cv) { lb.cv = cv; lb.opts = cfg.opts; if (!exp) lb.bmode = cfg.bmode; }
				if (dst) lb.members[0].dst = dst;
				if (await store.setIfRev(LKEY(nid), lb, 0)) return json({ lobby: view(lb) });
			}
			return json({ error: 'busy, try again' }, 503);
		}
		if (action === 'msurv-lobby-join') {
			if (!okId) return json({ error: 'bad lobby id' }, 400);
			const lb0 = await store.get(LKEY(id));
			if (!live(lb0)) return json({ error: 'lobby closed', closed: true }, 404);
			// friends only: the host must be YOUR friend and you THEIRS (the server's lists, not the client's)
			const hostUser = lb0.host === username ? user : await store.get(lb0.host);
			if (lb0.host !== username && (!myFriends.includes(lb0.host) || !Array.isArray(hostUser?.friends) || !hostUser.friends.includes(username)))
				return json({ error: 'only the host\'s friends can join' }, 403);
			// DLC D0b: an Expedition lobby takes only players on the same content version (a stale cache reloads)
			if (lb0.dv != null && body.dv !== lb0.dv) return json({ error: 'your game is out of date: reload', mode: lb0.mode, dv: lb0.dv }, 409);
			// DLC D16: a base lobby takes only players of its ruleset (an old client and a new one never play together)
			if (lb0.dv == null) {
				const mine = msurvRulesOf(body.rules), theirs = lb0.rules || 1;
				if (mine !== theirs) return json({ error: mine < theirs ? 'your game is out of date: reload' : 'the host is on an old version of the game (out of date)', rules: theirs }, 409);
			}
			// U2: a lobby of a co-op version takes only that version (an old client: its own "out of date: reload" message)
			if (lb0.cv) {
				const mine = msurvCvOf(body.cv);
				if (mine !== lb0.cv) return json({ error: mine > lb0.cv ? 'the host is on an old version of the game (out of date)' : 'your game is out of date: reload', cv: lb0.cv }, 409);
			}
			const dst = msurvDstOf(body.dst);
			const r = await mutate(lb => {
				const me = member(lb, username);
				if (me) { me.dex = dexOf(body.dex); me.shiny = !!body.shiny; me.seen = now; if (dst) me.dst = dst; return; }
				if (!lb.open || lb.start) return { error: 'already started', status: 409 };
				if (lb.members.filter(m => m.name === lb.host || now - (m.seen || 0) < MSURV_MEMBER_IDLE_MS).length >= MSURV_MAX) return { error: 'lobby full', max: MSURV_MAX, status: 409 };
				lb.members.push({ name: username, dex: dexOf(body.dex), shiny: !!body.shiny, ready: false, seen: now, ...(dst ? { dst } : {}) });
			});
			if (r.error) return fail(r);
			await store.delete(IKEY(username, r.lb.host));   // the invite is used up
			return json({ lobby: view(r.lb) });
		}
		if (action === 'msurv-lobby-leave') {
			if (!okId) return json({ error: 'bad lobby id' }, 400);
			const lb = await store.get(LKEY(id));
			if (!lb || !member(lb, username)) return json({ ok: true });
			if (lb.host === username) {
				// the host leaving closes the lobby: its row, every member's signalling / relay row
				// and the invites still out (all exact keys)
				await store.delete(LKEY(id));
				await store.deleteKeys([...lb.members.flatMap(m => [SKEY(id, m.name), RKEY(id, m.name)]),
					...Object.keys(lb.invited || {}).filter(n => NAME_RE.test(n)).map(n => IKEY(n, username))]);
				return json({ ok: true, closed: true });
			}
			if (live(lb)) await mutate(l => { const n = l.members.length; l.members = l.members.filter(m => m.name !== username); return l.members.length === n ? false : undefined; });
			await store.deleteKeys([SKEY(id, username), RKEY(id, username)]);
			return json({ ok: true });
		}
		if (action === 'msurv-lobby-poll') {
			if (!okId) return json({ error: 'bad lobby id' }, 400);
			let lb = await store.get(LKEY(id));
			if (!live(lb)) return json({ closed: true });
			const me = member(lb, username);
			if (!me) return json({ closed: true, removed: true });
			if (now - (me.seen || 0) >= MSURV_SEEN_BEAT_MS) {
				const r = await mutate(l => { const m = member(l, username); if (!m) return { error: 'removed', status: 200, closed: true }; m.seen = now; });
				if (r.error) return json({ closed: true, removed: true });
				lb = r.lb;
			}
			const left = relayLeft(await budgetOf(lb.host));   // (the lobby's warning: "Relay: N min left today")
			if (body.v != null && Number(body.v) === (lb.rev || 0)) return json({ unchanged: true, v: lb.rev || 0, relayLeft: left });
			return json({ lobby: view(lb), relayLeft: left });
		}
		if (action === 'msurv-lobby-update') {
			if (!okId) return json({ error: 'bad lobby id' }, 400);
			const r = await mutate(lb => {
				const me = member(lb, username);
				if (!me) return { error: 'not in this lobby', status: 403, closed: true };
				const isHost = lb.host === username;
				if ((body.open != null || body.start != null) && !isHost) return { error: 'only the host can do that', status: 403 };
				if (body.dex != null) me.dex = dexOf(body.dex);
				if (body.shiny != null) me.shiny = !!body.shiny;
				if (body.ready != null && !isHost) me.ready = !!body.ready;
				if (body.dst != null) { const d = msurvDstOf(body.dst); if (d) me.dst = d; }
				// (U2: the host changes the run while the lobby waits; the guests are asked to ready up again)
				if (body.cfg != null) {
					if (!isHost) return { error: 'only the host can do that', status: 403 };
					if (!lb.cv) return { error: 'this lobby has no options', status: 409 };
					if (lb.start) return { error: 'already started', status: 409 };
					const c = msurvLobbyCfg(body.cfg, lb.dv != null, lb.mode);
					if (c.error) return { error: c.error, status: 400 };
					const was = JSON.stringify([lb.bmode, lb.opts]);
					lb.opts = c.opts; if (lb.dv == null) lb.bmode = c.bmode;
					if (lb.dv != null && lb.mode === 'exp-dive' && typeof body.cfg.map === 'string' && body.cfg.map.startsWith('dive:') && MSURV_DIVE_ROUTES.includes(body.cfg.map.slice(5))) lb.map = body.cfg.map;
					if (JSON.stringify([lb.bmode, lb.opts]) !== was) for (const m of lb.members) if (m.name !== lb.host) m.ready = false;
				}
				me.seen = now;
				if (body.open === true) { lb.open = true; lb.start = null; for (const m of lb.members) if (m.name !== lb.host) m.ready = false; }
				else if (body.open === false) lb.open = false;
				if (body.start != null) {
					if (lb.start) return { error: 'already started', status: 409 };
					const live2 = lb.members.filter(m => m.name === lb.host || now - (m.seen || 0) < MSURV_MEMBER_IDLE_MS);
					if (live2.length < 2) return { error: 'you need at least one friend in the lobby', status: 409 };
					if (live2.some(m => m.name !== lb.host && !m.ready)) return { error: 'not everyone is ready', status: 409 };
					// (U2: a Dive from a saved stage: everyone must have reached it on that route)
					const dstart = lb.cv && lb.mode === 'exp-dive' && lb.opts ? lb.opts.start || 1 : 1;
					if (dstart > 1) {
						const route = String(lb.map || 'dive:forest').slice(5);
						const short = live2.filter(m => !(m.dst && m.dst[route] >= dstart)).map(m => m.name);
						if (short.length) return { error: 'a member has not reached that floor', who: short, status: 409 };
					}
					const seed = Math.floor(+body.start.seed);
					lb.members = live2;
					lb.open = false;
					lb.start = { seed: seed >= 0 && seed < 1e9 ? seed : Math.floor(Math.random() * 1e6), at: now, host: lb.host,
						members: live2.map(m => ({ uid: m.name, name: m.name, dex: m.dex, shiny: !!m.shiny })) };
					if (lb.dv != null) { lb.start.mode = lb.mode; lb.start.dv = lb.dv; }   // (DLC D0b: an Expedition lobby's start)
					// (3D co-op: the host says this run is the 3D one, and every player's page goes to it. Classic and Dive only)
					if (body.start.d3 === true && (lb.mode === 'exp-classic' || lb.mode === 'exp-dive')) lb.start.d3 = true;
					else if (lb.rules) lb.start.rules = lb.rules;   // (DLC D16: a base lobby's ruleset)
					if (lb.dv != null && lb.map) { lb.start.map = lb.map; lb.start.diff = lb.diff; }   // (DLC D11: its map and tier)
					if (lb.cv) { lb.start.cv = lb.cv; lb.start.opts = lb.opts || {}; if (lb.dv == null) lb.start.bmode = lb.bmode || 'normal'; }   // (U2)
				}
			});
			if (r.error) return fail(r);
			return json({ lobby: view(r.lb) });
		}

		// ---- invites (a row per pair + a bell message in the friend's DM inbox) ----
		if (action === 'msurv-invite') {
			if (!okId) return json({ error: 'bad lobby id' }, 400);
			const to = String(body.to || '').trim().toLowerCase();
			if (!NAME_RE.test(to) || to === username || !myFriends.includes(to)) return json({ error: 'you can only invite your friends' }, 403);
			let fresh = false;
			const prevInv = await store.get(IKEY(to, username));
			const recent = !!prevInv && prevInv.id === id && now - (+prevInv.at || 0) < MSURV_INVITE_TTL_MS / 3;
			const r = await mutate(lb => {
				if (lb.host !== username) return { error: 'only the host can invite', status: 403 };
				if (!lb.open || lb.start) return { error: 'already started', status: 409 };
				if (member(lb, to)) return { error: 'already in the lobby', status: 409 };
				if (lb.members.length >= MSURV_MAX) return { error: 'lobby full', max: MSURV_MAX, status: 409 };
				lb.invited = lb.invited || {};
				for (const n of Object.keys(lb.invited)) if (now - lb.invited[n] >= MSURV_INVITE_TTL_MS) delete lb.invited[n];
				if (recent) return false;   // just sent (and still there): no second write, no second bell message
				fresh = true;
				lb.invited[to] = now;
			});
			if (r.error) return fail(r);
			if (fresh) {
				await store.setJSON(IKEY(to, username), { id, host: username, at: now });
				const room = 'chat:dm:' + to;
				const list = (await store.get(room)) || [];
				list.push({ from: username, text: ('🎮 ' + username + ' invites you to MicaSurvivor co-op! Open /micasurvivor/ within 3 min to join.').slice(0, 140), emote: null, ts: now, kind: 'msurv-invite' });
				await store.setJSON(room, list.slice(-40));
			}
			return json({ ok: true, sent: fresh, lobby: view(r.lb) });
		}
		if (action === 'msurv-invites') {
			const prefix = 'msurvinv:' + username + ':';
			const rows = (await store.list(prefix)).filter(x => x.key.startsWith(prefix) && NAME_RE.test(x.key.slice(prefix.length)));
			const out = [], dead = [];
			for (const x of rows) {
				const from = x.key.slice(prefix.length), v = x.value || {};
				const lb = myFriends.includes(from) && now - (+v.at || 0) < MSURV_INVITE_TTL_MS && /^[0-9a-f]{12}$/.test(String(v.id)) ? await store.get(LKEY(v.id)) : null;
				if (lb && live(lb) && lb.host === from && lb.open && !lb.start && !member(lb, username) && lb.members.length < MSURV_MAX)
					out.push({ from, id: v.id, at: v.at, members: lb.members.length });
				else dead.push(x.key);
			}
			if (dead.length) await store.deleteKeys(dead);
			// presence ("in MicaSurvivor"), only for players someone can see, and at most once a minute
			const STATUSES = ['micasurvivor', 'micasurvivor:lobby', 'micasurvivor:run'];
			if (!body.quiet && myFriends.length) {
				const status = STATUSES.includes(body.status) ? body.status : 'micasurvivor';
				const pres = await store.get('presence:' + username);
				if (!pres || pres.status !== status || now - (pres.lastSeen || 0) >= MSURV_PRESENCE_MS)
					await store.setJSON('presence:' + username, { name: username, map: '', x: 0, y: 0, facing: 'down', status, region: 'MicaSurvivor', lastSeen: now });
			}
			return json({ invites: out, now });
		}
		if (action === 'msurv-invite-decline') {
			const from = String(body.from || '').trim().toLowerCase();
			if (!NAME_RE.test(from)) return json({ error: 'bad name' }, 400);
			await store.delete(IKEY(username, from));
			return json({ ok: true });
		}

		// ---- WebRTC signalling (offer / answer / ICE), one window row per sender ----
		if (action === 'msurv-signal-put') {
			const g = await myLobby();
			if (g.error) return fail(g);
			const w = cleanWindow(g.lb, body.to, MSURV_SIGNAL_WINDOW, 0);
			if (w.error) return json({ error: w.error, ...(w.max ? { max: w.max } : {}) }, w.status);
			const row = { ts: now, to: w.out };
			if (JSON.stringify(row).length > MSURV_SIGNAL_MAX) return json({ error: 'signal too large', max: MSURV_SIGNAL_MAX }, 413);
			await store.setJSON(SKEY(id, username), row);
			return json({ ok: true });
		}
		if (action === 'msurv-signal-poll') {
			const g = await myLobby();
			if (g.error) return fail(g);
			const msgs = {};
			for (const m of g.lb.members) {
				if (m.name === username) continue;
				const row = await store.get(SKEY(id, m.name));
				const list = row && row.to && Array.isArray(row.to[username]) ? row.to[username].filter(e => e[0] > sinceOf(m.name)) : [];
				if (list.length) msgs[m.name] = list;
			}
			return json({ msgs, members: g.lb.members.map(m => m.name) });
		}

		// ---- relay fallback (no direct connection): one window row per sender, acked by seq ----
		if (action === 'msurv-relay-push' || action === 'msurv-relay-pull') {
			const g = await myLobby();
			if (g.error) return fail(g);
			// the host's daily relay minutes: used up -> refused (pushes AND pulls), until the next UTC day
			if (budgetOut(await budgetOf(g.lb.host))) return json(BUDGET_ERR, 403);
			const pre = 'msurvrelay:' + id + ':';
			const rows = new Map((await store.list(pre)).filter(x => x.key.startsWith(pre)).map(x => [x.key.slice(pre.length), x.value]));
			if (action === 'msurv-relay-push') {
				const mine = rows.get(username);
				if (mine && now - (mine.ts || 0) < MSURV_RELAY_MIN_MS) return json({ error: 'slow down', wait: MSURV_RELAY_MIN_MS - (now - mine.ts) }, 429);
				const w = cleanWindow(g.lb, body.to || {}, MSURV_RELAY_WINDOW, MSURV_RELAY_MSG_MAX);
				if (w.error) return json({ error: w.error, ...(w.max ? { max: w.max } : {}) }, w.status);
				const ack = {};
				for (const [who, s] of Object.entries(body.ack || {})) if (who !== username && member(g.lb, who) && Number.isSafeInteger(s)) ack[who] = s;
				const row = { ts: now, to: w.out, ack };
				if (JSON.stringify(row).length > MSURV_RELAY_MAX) return json({ error: 'relay window too large', max: MSURV_RELAY_MAX }, 413);
				if (!(await spendMinute(g.lb.host))) return json(BUDGET_ERR, 403);
				await store.setJSON(RKEY(id, username), row);
			}
			const msgs = {}, acks = {}, age = {};
			for (const m of g.lb.members) {
				if (m.name === username) continue;
				const row = rows.get(m.name);
				if (!row || now - (row.ts || 0) >= MSURV_RELAY_STALE_MS) continue;
				age[m.name] = now - (row.ts || 0);
				const list = row.to && Array.isArray(row.to[username]) ? row.to[username].filter(e => e[0] > sinceOf(m.name)) : [];
				if (list.length) msgs[m.name] = list;
				if (row.ack && Number.isSafeInteger(row.ack[username])) acks[m.name] = row.ack[username];
			}
			return json({ msgs, acks, age, members: g.lb.members.map(m => m.name), started: !!g.lb.start, relayLeft: relayLeft(await budgetOf(g.lb.host)) });
		}
		return json({ error: 'unknown action' }, 400);
	}

	// a friend reads a MICATRO run's latest view (read-only spectating)
	// (a friend's SCOUNDREL / PAIR OF PEARS run: scoundrel-state / pears-state, the same rules over SOLO_LIVE's row)
	if (action === 'micatro-state' || soloGameOf(action, '', '-state')) {
		const who = String(body.username || '').trim().toLowerCase();
		// (a friend; or, for Pocket Enhanced, a player of a tournament the viewer is in: server/pocket_pvp.mjs tourmates)
		if (!who || !(user.friends.includes(who) || (action === 'pocket-state' && await tourmates(store, username, who)))) return json({ error: 'not your friend' }, 403);
		const ms = await store.get((action === 'micatro-state' ? 'micatrostate:' : SOLO_LIVE[soloGameOf(action, '', '-state')]) + who);
		const now = Date.now();
		if (!ms || now - ms.ts > MICATRO_STALE_MS) return json({ snapshot: null, live: false });
		// the same cap as card spectating; a viewer with a fresh heartbeat always gets back in
		const prefix = 'spec:' + who + ':';
		let mine = 0;
		const watching = [];
		for (const r of await store.list(prefix)) {
			const name = r.key.slice(prefix.length), t = +r.value || 0;
			if (name === username) mine = t;
			if (now - t < SPEC_WINDOW_MS) watching.push(name);
		}
		if (!watching.includes(username) && watching.length >= SPEC_CAP) return json({ snapshot: null, full: true, max: SPEC_CAP }, 403);
		// heartbeat: I'm watching `who` (throttled — a 1s poll needn't be a 1s row write)
		if (now - mine >= SPEC_BEAT_MS) await store.setJSON('spec:' + who + ':' + username, now);
		if (!watching.includes(username)) watching.push(username);
		const watchers = watching.length, watcherNames = watching.slice(0, SPEC_CAP);
		if (body.seq != null && Number(body.seq) === ms.seq) {
			return json({ unchanged: true, seq: ms.seq, room: ms.room, label: ms.label, over: !!ms.over, won: !!ms.won, watchers, watcherNames, ...(ms.replay ? { replay: ms.replay } : {}) });
		}
		return json({ ...ms, watchers, watcherNames });
	}

	// ---------- MICASURVIVOR live spectating + replays (M5 batch 12c; the rows are listed at MSURV_LIVE_BEAT_MS) ----------
	// publish-micasurvivor {run, label, mode, dex, group?, over?, snapshot?}: the player's client calls it every ~10 s
	// WITHOUT a snapshot (a watcher check that only reads, and refreshes the beacon when it is due), and every ~1 s WITH
	// one while someone watches. The snapshot row is written only when a friend's heartbeat is fresh, so an unwatched
	// run writes nothing but its beacon (start, end, every MSURV_LIVE_BEAT_MS).
	if (action === 'publish-micasurvivor') {
		const now = msurvNow();
		const NAME_RE = /^[a-z0-9_.-]{1,40}$/;
		const run = String(body.run || '');
		if (!/^[0-9a-f]{8,16}$/.test(run)) return json({ error: 'bad run id' }, 400);
		const label = String(body.label || '').replace(/[\u0000-\u001f]/g, ' ').slice(0, 48).trim();
		const mode = /^[a-z]{1,12}$/.test(String(body.mode)) || MSURV_EXP_MODE_RE.test(String(body.mode)) ? String(body.mode) : 'normal';   // (DLC D0b: 'exp-…' too)
		const dex = Math.max(0, Math.min(2000, Math.floor(+body.dex) || 0));
		const group = Array.isArray(body.group) ? [...new Set(body.group.map(x => String(x).toLowerCase()).filter(x => NAME_RE.test(x)))].slice(0, MSURV_MAX) : [];
		// (owner, 2026-11-19: every mode can be watched) a guest of a 3D co-op run shows no frames of its own: its beacon names
		// the party's host (`via`, one of the party), and a friend who opens the guest is shown the host's run
		const via = typeof body.via === 'string' && NAME_RE.test(body.via.toLowerCase()) && body.via.toLowerCase() !== username && group.includes(body.via.toLowerCase()) ? body.via.toLowerCase() : '';
		const over = !!body.over;
		const hasSnap = body.snapshot != null;
		if (hasSnap && (typeof body.snapshot !== 'object' || Array.isArray(body.snapshot))) return json({ error: 'bad snapshot' }, 400);
		if (hasSnap && JSON.stringify(body.snapshot).length > MSURV_SNAPSHOT_MAX) return json({ error: 'snapshot too large', max: MSURV_SNAPSHOT_MAX }, 413);
		const friends = Array.isArray(user.friends) ? user.friends : [];
		const wrote = { live: false, state: false };
		// no friends: nobody can watch, so nothing is written (or even scanned)
		// (a party's run: the others' friends can watch it, so it is published all the same)
		if (!friends.length && group.length < 2) return json({ ok: true, watchers: 0, watcherNames: [], wrote, every: 0 });
		const prev = await store.get('msurvlive:' + username);
		const same = !!prev && prev.run === run;
		const gk = group.join(',');
		// (spectator bets, stage 2: the beacon carries the run's bet report. Its milestone is the clock (server/bets.mjs WIN_MS), so
		// `prog` is not kept: the beacon is rewritten for a bet only when its result (or its party's host) changes)
		const msBet = bets.cleanReport(body.bet && typeof body.bet === 'object' ? { ...body.bet, run, prog: 0 } : null, same ? prev.bet : null, now, { mode }) || (same && prev.bet ? prev.bet : null);
		const betMoved = JSON.stringify((same && prev.bet) || null) !== JSON.stringify(msBet);
		const due = same
			? (over ? !prev.over || betMoved : !prev.over && (betMoved || prev.mode !== mode || (prev.group || []).join(',') !== gk || (prev.via || '') !== via || now - (+prev.ts || 0) >= MSURV_LIVE_BEAT_MS))
			: !over;
		if (due) {
			await store.setJSON('msurvlive:' + username, { run, ts: now, since: same ? prev.since || now : now, label, mode, dex, group, over, ...(via ? { via } : {}), ...(msBet ? { bet: msBet } : {}) });
			wrote.live = true;
			// go-live alerts: a run starting while no run of theirs was live (the beacon, not presence, says a MicaSurvivor run is live)
			const wasLive = !!prev && !prev.over && now - (+prev.ts || 0) < MSURV_LIVE_TTL_MS;
			if (!over && !wasLive) await goLiveSend(store, user, username, { kind: 'micasurvivor' }, label || 'MicaSurvivor', now);
		}
		// (the stars friends have riding on this run, for the player's badge; its reported result settles them)
		const msRiding = msBet ? await bets.onPublish('micasurvivor', username, msBet, over, msBet.res === 'win').catch(() => null) : null;
		const ride = msRiding ? { riding: msRiding.riding, bettors: msRiding.bettors } : {};
		// a watcher counts if they are your friend, or (a party's run) a friend of one of the party: micasurvivor-state, the only
		// writer of these heartbeats, checked that before it wrote one, and checks it again at each poll
		const ws = (await msurvWatchers(store, username, now)).filter(w => !w.stale && (friends.includes(w.name) || group.length > 1));
		const watcherNames = ws.map(w => w.name).slice(0, SPEC_CAP);
		let slow = false, every = MSURV_STATE_MIN_MS;
		if (hasSnap && watcherNames.length) {
			// the watched minutes today (a UTC minute counts once): past the allowance, one snapshot per 5 s
			const BK = 'msurvspecbudget:' + username + ':' + new Date(now).toISOString().slice(0, 10).replace(/-/g, '');
			const minute = Math.floor(now / 60_000);
			const b = (await store.get(BK)) || { rev: 0, used: 0, last: -1 };
			if (b.last !== minute) {
				if ((b.used || 0) >= MSURV_SPEC_DAILY_MIN) slow = true;
				else await store.setIfRev(BK, { rev: (b.rev || 0) + 1, used: (b.used || 0) + 1, last: minute }, b.rev || 0);
			}
			if (slow) every = MSURV_STATE_SLOW_MS;
			const st = await store.get('msurvstate:' + username);
			if (!over && st && st.run === run && now - (+st.ts || 0) < every) {
				return json({ ok: true, watchers: watcherNames.length, watcherNames, wrote, slow, every, wait: every - (now - st.ts), ...ride });
			}
			const seq = Number.isFinite(+body.seq) ? Math.max(0, Math.floor(+body.seq)) : 0;
			await store.setJSON('msurvstate:' + username, { run, seq, ts: now, snap: body.snapshot, label, mode, group, over, watchers: watcherNames.length, watcherNames });
			wrote.state = true;
		}
		return json({ ok: true, watchers: watcherNames.length, watcherNames, wrote, slow, every, ...ride });
	}

	// a friend reads a MicaSurvivor run's latest snapshot (read-only spectating; both must have each other as friends).
	// Heartbeats msurvspec:<who>:<me> (at most every SPEC_BEAT_MS) only while the run is live.
	if (action === 'micasurvivor-state') {
		const now = msurvNow();
		const who = String(body.username || '').trim().toLowerCase();
		if (!who || who === username) return json({ error: 'not your friend' }, 403);
		const mutual = async (a) => { if (!(user.friends || []).includes(a)) return false; const t = await store.get(a); return !!t && Array.isArray(t.friends) && t.friends.includes(username); };
		const [b, st] = await Promise.all([store.get('msurvlive:' + who), store.get('msurvstate:' + who)]);
		// (owner, 2026-11-19) a party's run is watched by a friend of ANY of the party: `who` need not be your friend when one of
		// its party is, and that player's own live beacon says it is in `who`'s run (`via`: both sides named the run)
		let ok = await mutual(who);
		if (!ok && b && Array.isArray(b.group) && b.group.length > 1 && !b.over && now - (+b.ts || 0) < MSURV_LIVE_TTL_MS) {
			for (const m of b.group) {
				if (m === who || m === username || !(await mutual(m))) continue;
				const mb = await msurvLiveOf(store, m, now);
				if (mb && mb.via === who) { ok = true; break; }
			}
		}
		if (!ok) return json({ error: 'not your friend' }, 403);
		const sameRun = !!b && !!st && st.run === b.run;
		const head = { label: (b && b.label) || '', mode: (b && b.mode) || 'normal', dex: (b && b.dex) || 0, group: (b && b.group) || [], run: (b && b.run) || null };
		// a guest of a party's 3D run: the run to watch is its host's (the watcher's page goes there); no heartbeat on the guest
		if (b && b.via && !b.over && now - (+b.ts || 0) < MSURV_LIVE_TTL_MS) return json({ ...head, live: true, waiting: true, snapshot: null, via: b.via });
		const same = body.seq != null && sameRun && Number(body.seq) === st.seq;
		// the run is over: its last snapshot (with the summary) if a watcher saw it end, else just "it ended"
		if (b && b.over) {
			if (sameRun && st.over) return json({ ...head, live: false, over: true, seq: st.seq, ...(same ? { unchanged: true } : { snapshot: st.snap }) });
			return json({ ...head, live: false, over: true, snapshot: null });
		}
		if (!b || now - (+b.ts || 0) >= MSURV_LIVE_TTL_MS) return json({ live: false, snapshot: null });
		const ws = await msurvWatchers(store, who, now);
		const active = ws.filter(w => !w.stale).map(w => w.name);
		if (!active.includes(username) && active.length >= SPEC_CAP) return json({ ...head, live: true, snapshot: null, full: true, max: SPEC_CAP }, 403);
		const mine = ws.find(w => w.name === username);
		if (!mine || now - mine.t >= SPEC_BEAT_MS) await store.setJSON('msurvspec:' + who + ':' + username, now);
		if (!active.includes(username)) active.push(username);
		const watchers = active.length, watcherNames = active.slice(0, SPEC_CAP);
		if (!sameRun || now - (+st.ts || 0) >= MSURV_STATE_STALE_MS) return json({ ...head, live: true, waiting: true, snapshot: null, watchers, watcherNames });
		if (same) return json({ ...head, live: true, unchanged: true, seq: st.seq, over: !!st.over, watchers, watcherNames });
		return json({ ...head, live: true, seq: st.seq, over: !!st.over, snapshot: st.snap, age: now - st.ts, watchers, watcherNames });
	}

	// upload a finished MicaSurvivor run's replay -> its id (the share link /micasurvivor/?replay=<id> or /msr/<id>).
	// {code, meta, rid?}: `rid` is the client's own id for that replay, so a retried upload returns the first id instead
	// of storing it twice. Validates the packed stream (unpacked under a cap): {v:1, h:{...}, f:[frames], ev?:[events]}.
	if (action === 'micasurvivor-replay-put') {
		const now = msurvNow();
		const code = String(body.code || '');
		if (code.length > MSURV_REPLAY_MAX) return json({ error: 'replay too large', max: MSURV_REPLAY_MAX }, 413);
		if (!/^[GR]1\.[A-Za-z0-9_-]+$/.test(code)) return json({ error: 'bad replay' }, 400);
		// (plan 3f) a 3D run's tape: {v: 3, h, f: [frame objects]} (m3d/net.js Tape). Kept in a list of the player's OWN 3D replays.
		if (body.d3 === true) {
			const text3 = await unpackCapped(code, MSURV_REPLAY_UNPACKED);
			let t3 = null; try { t3 = text3 ? JSON.parse(text3) : null; } catch { t3 = null; }
			if (!t3 || typeof t3 !== 'object' || Array.isArray(t3) || t3.v !== 3 || !t3.h || typeof t3.h !== 'object' || Array.isArray(t3.h) || !Array.isArray(t3.f) || !t3.f.length
				|| !t3.f.every(x => x && typeof x === 'object' && !Array.isArray(x) && Number.isFinite(x.t) && Array.isArray(x.p))) return json({ error: 'not a 3D run replay' }, 400);
			if (t3.f.length > MSURV_REPLAY_FRAMES) return json({ error: 'too many frames', max: MSURV_REPLAY_FRAMES }, 413);
			const K3 = 'msurvreplays3d:' + username, i3 = (await store.get(K3)) || { ids: [] };
			const l3 = Array.isArray(i3.ids) ? i3.ids.filter(e => e && REPLAY_ID_RE.test(String(e.id))) : [];
			let id3 = null; for (let i = 0; i < 8; i++) { id3 = randomBytes(4).toString('hex'); if (!(await store.get('msurvreplay:' + id3))) break; }
			const meta3 = { ...cleanMsurvReplayMeta({ ...(body.meta && typeof body.meta === 'object' ? body.meta : {}), d3: true }), frames: t3.f.length };
			await store.setJSON('msurvreplay:' + id3, { code, meta: meta3, by: username, when: now });
			// (the meta rides on the list's entry too: the player's list of 3D replays is read from this one row, never from the
			// replays themselves, which are up to 1.2 MB each)
			const n3 = [{ id: id3, when: now, meta: meta3 }, ...l3], gone = [];
			while (n3.length > MSURV_REPLAY3D_PER_USER) { const e = n3.pop(), old = await store.get('msurvreplay:' + e.id); if (old && old.by === username && old.meta && old.meta.d3 === true && old.keep !== true) { await store.delete('msurvreplay:' + e.id); gone.push(e.id); } }   // (only this player's own 3D rows; a KEPT one stays, listed by replaykeep:)
			await store.setJSON(K3, { ids: n3 });
			return json({ ok: true, id: id3, evicted: gone, max: MSURV_REPLAY3D_PER_USER });
		}
		const rid = /^[0-9a-f]{8,16}$/.test(String(body.rid || '')) ? String(body.rid) : '';
		const IKEY = 'msurvreplays:' + username;
		const idx = (await store.get(IKEY)) || { ids: [] };
		const list = Array.isArray(idx.ids) ? idx.ids.filter(e => e && REPLAY_ID_RE.test(String(e.id))) : [];
		const v2 = body.v === 2;
		const seg = v2 ? Number(body.seg) : 0, last = v2 ? !!body.last : true, keep = v2 ? !!body.keep : true;
		if (v2 && (!rid || !Number.isInteger(seg) || seg < 0)) return json({ error: 'bad segment' }, 400);
		if (v2 && seg >= MSURV_SESSION_SEGS) return json({ error: 'session full', max: MSURV_SESSION_SEGS }, 413);
		const dup = rid ? list.find(e => e.rid === rid) : null;
		const single = !v2 || (seg === 0 && last && !(dup && dup.v === 2));
		if (single && dup && !dup.v && (await store.get('msurvreplay:' + dup.id))) {
			if (keep && dup.bg) { delete dup.bg; await store.setJSON(IKEY, { ids: list }); }
			return json({ ok: true, id: dup.id, again: true });
		}
		const text = await unpackCapped(code, MSURV_REPLAY_UNPACKED);
		let r = null;
		try { r = text ? JSON.parse(text) : null; } catch { r = null; }
		if (!r || typeof r !== 'object' || Array.isArray(r) || (r.v !== 1 && r.v !== 2) || !r.h || typeof r.h !== 'object' || Array.isArray(r.h)
			|| !Array.isArray(r.f) || !r.f.length || !r.f.every(x => Array.isArray(x)) || (r.ev != null && !Array.isArray(r.ev))) return json({ error: 'not a run replay' }, 400);
		// a v2 segment says which session and segment it is (its header), and must match the request
		if (v2 && (r.v !== 2 || r.h.sid !== rid || r.h.seg !== seg)) return json({ error: 'segment does not match' }, 400);
		if (!v2 && r.v !== 1 && !(r.v === 2 && r.h.seg === 0)) return json({ error: 'not a run replay' }, 400);
		if (r.f.length > (r.v === 2 ? MSURV_SEG_FRAMES : MSURV_REPLAY_FRAMES)) return json({ error: 'too many frames', max: r.v === 2 ? MSURV_SEG_FRAMES : MSURV_REPLAY_FRAMES }, 413);
		// the player's list past the cap: background sessions (not shared) go first, then the oldest; only your own rows
		const evictPast = async (next, keepId) => {
			const evicted = [];
			while (next.length > MSURV_REPLAY_PER_USER) {
				let i = -1;
				for (let j = next.length - 1; j >= 0; j--) if (next[j].bg && next[j].id !== keepId) { i = j; break; }
				if (i < 0) i = next.length - 1;
				const [e] = next.splice(i, 1);
				if (e.v === 2) {
					const ss = await store.get('msurvsess:' + e.id);
					if (ss && ss.by === username && ss.keep !== true) {   // (a KEPT one stays: replay-keep, listed by replaykeep:)
						for (let k = 0; k < (Array.isArray(ss.idx) ? ss.idx.length : 0); k++) await store.delete('msurvseg:' + e.id + ':' + k);
						await store.delete('msurvsess:' + e.id); evicted.push(e.id);
					}
				} else {
					const old = await store.get('msurvreplay:' + e.id);
					if (old && old.by === username && old.keep !== true) { await store.delete('msurvreplay:' + e.id); evicted.push(e.id); }
				}
			}
			return evicted;
		};
		const newId = async (prefix) => { let id = null; for (let i = 0; i < 8; i++) { id = randomBytes(4).toString('hex'); if (!(await store.get(prefix + id))) break; } return id; };
		if (single) {
			const meta = { ...cleanMsurvReplayMeta(body.meta), frames: r.f.length };
			const id = await newId('msurvreplay:');
			await store.setJSON('msurvreplay:' + id, { code, meta, by: username, when: now });
			const next = [{ id, when: now, ...(rid ? { rid } : {}), ...(keep ? {} : { bg: 1 }) }, ...list.filter(e => e.id !== id)];
			const evicted = await evictPast(next, id);
			await store.setJSON(IKEY, { ids: next });
			return json({ ok: true, id, evicted, max: MSURV_REPLAY_PER_USER });
		}
		// U4: a segment of a session
		let id = dup && dup.v === 2 ? dup.id : null;
		let sess = id ? await store.get('msurvsess:' + id) : null;
		if (sess && sess.by !== username) return json({ error: 'not yours' }, 403);
		if (!sess) {
			if (seg !== 0) return json({ error: 'session missing', next: 0 }, 409);
			// (a retry of a first segment whose session row never landed: the id the list already names is used again,
			// not a second session. Before, the session row was written first and a death before the list left an orphan.)
			id = id || await newId('msurvsess:');
			sess = { by: username, sid: rid, when: now, idx: [], players: [], meta: {}, done: false };
		}
		if (seg > sess.idx.length) return json({ error: 'segment gap', next: sess.idx.length }, 409);
		if (sess.done && seg >= sess.idx.length) return json({ error: 'session closed' }, 409);
		const str = (v, n) => String(v ?? '').replace(/[\u0000-\u001f]/g, '').slice(0, n).trim();
		let t = 0;
		for (let i = 0; i < r.f.length; i++) t += Number(r.f[i][0]) || 0;   // (a segment's first frame carries the run time)
		const mk = (Array.isArray(r.ev) ? r.ev : []).filter(e => Array.isArray(e) && ['bs', 'bk', 'z', 'dx'].includes(e[1])).slice(0, 30).map(e => [Math.max(0, Math.floor(Number(e[0]) || 0)), e[1]]);
		await store.setJSON('msurvseg:' + id + ':' + seg, { code });
		sess.idx[seg] = { seg, t0: Math.max(0, Number(r.f[0][0]) || 0) / 10, t1: t / 10, n: r.f.length, bytes: code.length, ...(mk.length ? { mk } : {}) };
		if (Array.isArray(r.h.players)) sess.players = r.h.players.slice(0, 8).map(p => ({ name: str(p && p.name, 40), dex: Math.max(0, Math.min(99999, Math.floor(Number(p && p.dex)) || 0)), shiny: p && p.shiny ? 1 : 0, k: ['me', 'l', 'o'].includes(p && p.k) ? p.k : 'o', c: Math.max(0, Math.min(7, Math.floor(Number(p && p.c)) || 0)) }));
		sess.meta = { ...cleanMsurvReplayMeta(body.meta), frames: sess.idx.reduce((a, x) => a + ((x && x.n) || 0), 0), segs: sess.idx.length };
		if (last) {
			sess.done = true;
			const e = r.h.end && typeof r.h.end === 'object' ? r.h.end : {};
			const int = (v, lo, hi) => Math.max(lo, Math.min(hi, Math.floor(Number(v)) || 0));
			sess.end = { time: int(e.time, 0, 12 * 3600), level: int(e.level, 0, 9999), kills: int(e.kills, 0, 1e8), bosses: int(e.bosses, 0, 1e5), dead: !!e.dead,
				moves: (Array.isArray(e.moves) ? e.moves : []).slice(0, 16).filter(m => Array.isArray(m)).map(m => [str(m[0], 32), int(m[1], 0, 99)]), ...(e.lim ? { lim: 1 } : {}) };
		}
		sess.upd = now;
		// the player's list first, then the session: a death between leaves a list entry the next try fills in (the list
		// skips an entry with no session), never a session nobody can find
		let evicted = [];
		const mine = list.find(e => e.id === id);
		if (!mine) {
			const next = [{ id, when: sess.when, rid, v: 2, ...(keep ? {} : { bg: 1 }) }, ...list];
			evicted = await evictPast(next, id);
			await store.setJSON(IKEY, { ids: next });
		} else if (keep && mine.bg) { delete mine.bg; await store.setJSON(IKEY, { ids: list }); }
		await store.setJSON('msurvsess:' + id, sess);
		return json({ ok: true, id, seg, n: sess.idx.length, done: !!sess.done, evicted, max: MSURV_SESSION_SEGS });
	}
	// U4: Share on a session already uploaded in the background: it is kept (no longer the first to go past the cap)
	if (action === 'micasurvivor-replay-keep') {
		const id = String(body.id || '');
		if (!REPLAY_ID_RE.test(id)) return json({ error: 'bad id' }, 400);
		const IKEY = 'msurvreplays:' + username;
		const idx = (await store.get(IKEY)) || { ids: [] };
		const list = Array.isArray(idx.ids) ? idx.ids : [];
		const e = list.find(x => x && x.id === id);
		if (!e) return json({ error: 'not found' }, 404);
		if (e.bg) { delete e.bg; await store.setJSON(IKEY, { ids: list }); }
		return json({ ok: true, id });
	}
	// your stored replays (newest first), with their display meta
	if (action === 'micasurvivor-replay-list') {
		const idx = (await store.get('msurvreplays:' + username)) || { ids: [] };
		const out = [];
		for (const e of (Array.isArray(idx.ids) ? idx.ids : []).slice(0, MSURV_REPLAY_PER_USER)) {
			if (!e || !REPLAY_ID_RE.test(String(e.id))) continue;
			const rec = await store.get((e.v === 2 ? 'msurvsess:' : 'msurvreplay:') + e.id);   // (U4: or a session)
			if (rec && rec.by === username) out.push({ id: e.id, when: rec.when || e.when || 0, meta: rec.meta || {}, ...(e.v === 2 ? { session: true, done: !!rec.done } : {}), ...(e.bg ? { bg: true } : {}) });
		}
		// (owner, 2026-11-19: every mode has its replays) the player's 3D runs too (msurvreplays3d:), which only the 3D page plays:
		// listed apart, each marked d3. An entry carries its meta (since 2026-11-19): it is not read again. One kept before that
		// is read once here; one past the replays' 30-day sweep is left out.
		const i3 = (await store.get('msurvreplays3d:' + username)) || { ids: [] }, out3 = [];
		for (const e of (Array.isArray(i3.ids) ? i3.ids : []).slice(0, MSURV_REPLAY3D_PER_USER)) {
			if (!e || !REPLAY_ID_RE.test(String(e.id))) continue;
			if (e.meta && typeof e.meta === 'object') { if (msurvNow() - (+e.when || 0) < 30 * 24 * 3600_000) out3.push({ id: e.id, when: e.when || 0, meta: { ...e.meta, d3: true }, d3: true }); continue; }
			const rec = await store.get('msurvreplay:' + e.id);
			if (rec && rec.by === username && rec.meta && rec.meta.d3 === true) out3.push({ id: e.id, when: rec.when || e.when || 0, meta: rec.meta, d3: true });
		}
		return json({ replays: out, max: MSURV_REPLAY_PER_USER, replays3d: out3, max3d: MSURV_REPLAY3D_PER_USER });
	}

	// THE ACCOUNT'S REPLAY LIBRARY (owner, 2026-11-19): every replay of yours the server holds, in every game, newest
	// first: {replays: [{game, id, label, when, kept?}], kept, keepMax}. One row per source: the library index
	// (replays:), MicaSurvivor's own two (msurvreplays:, msurvreplays3d:), your finished mail duels (amlist: -> amatch:),
	// and what you kept (replaykeep:). An entry past the 30-day sweep is left out unless kept. Each game's own replay link
	// is built by the client (site/replaylib.js). Scoundrel / Pair of Pears replays live on the device: the page adds those.
	if (action === 'replay-library') {
		const now = Date.now(), mnow = msurvNow(), out = [], seen = new Map();
		// (e.row: the row the replay lives in; one gone already (swept, or evicted from MicaSurvivor's own list) is left out)
		const add = (e) => { const k = e.game + ':' + e.id; if (seen.has(k)) return; seen.set(k, e); out.push(e); };
		const pins = (((await store.get('replaykeep:' + username)) || {}).pins || []).filter((p) => p && REPLAY_LIB_GAMES.includes(p.g) && libIdOk(p.g, p.id));
		for (const p of pins) add({ game: p.g, id: p.id, label: p.label || '', when: +p.when || 0, kept: true, row: p.g === 'mail' ? 'amatch:' + p.id : null });
		const fresh = (when, at = now) => at - (+when || 0) < REPLAY_LIB_TTL_MS;
		const lib = (await store.get('replays:' + username)) || {};
		for (const e of Array.isArray(lib.ids) ? lib.ids : []) if (e && REPLAY_LIB_GAMES.includes(e.g) && libIdOk(e.g, e.id) && fresh(e.when)) add({ game: e.g, id: e.id, label: e.label || '', when: +e.when || 0, row: REPLAY_LIB_PREFIX[e.g] + e.id });
		const mi = (await store.get('msurvreplays:' + username)) || {};
		for (const e of Array.isArray(mi.ids) ? mi.ids : []) if (e && REPLAY_ID_RE.test(String(e.id)) && fresh(e.when, mnow)) add({ game: 'micasurvivor', id: e.id, label: e.v === 2 ? 'MicaSurvivor session' : 'MicaSurvivor run', when: +e.when || 0, row: (e.v === 2 ? 'msurvsess:' : 'msurvreplay:') + e.id });
		const m3 = (await store.get('msurvreplays3d:' + username)) || {};
		for (const e of Array.isArray(m3.ids) ? m3.ids : []) if (e && REPLAY_ID_RE.test(String(e.id)) && fresh(e.when, mnow)) add({ game: 'micasurvivor3d', id: e.id, label: 'MicaSurvivor 3D' + (e.meta && e.meta.mon ? ' · ' + cleanLibLabel(e.meta.mon) : ''), when: +e.when || 0, row: 'msurvreplay:' + e.id });
		// a mail duel's replay is the match itself once it is over (amreplay-get); a Pokémon one has none
		const al = ((await store.get('amlist:' + username)) || []).filter((x) => typeof x === 'string' && /^[A-Z]{12}$/.test(x)).slice(-40);
		for (const mid of al) {
			if (seen.has('mail:' + mid)) continue;
			const m = await store.get('amatch:' + mid);
			if (m && m.status === 'over' && m.game !== 'pokemon' && Array.isArray(m.players) && m.players.includes(username)) add({ game: 'mail', id: mid, label: 'Mail duel vs ' + cleanLibLabel(m.players.find((p) => p !== username) || '?'), when: +m.updatedAt || 0 });
		}
		// a kept replay (not a mail duel, read above) is checked too: a MicaSurvivor one may be a session (msurvsess:)
		for (const e of out) if (e.kept && !e.row) e.row = [REPLAY_LIB_PREFIX[e.game] + e.id, ...(e.game === 'micasurvivor' ? ['msurvsess:' + e.id] : [])];
		const have = await store.existing(out.flatMap((e) => (Array.isArray(e.row) ? e.row : e.row ? [e.row] : [])));
		const live = out.filter((e) => (Array.isArray(e.row) ? e.row.some((k) => have.has(k)) : !e.row || have.has(e.row)));
		live.sort((a, b) => (b.when || 0) - (a.when || 0));
		return json({ replays: live.map(({ row, ...e }) => e), kept: pins.length, keepMax: REPLAY_KEEP_MAX });
	}
	// KEEP a replay of yours past the 30-day sweep, or let it go: {game, id, keep, label?}. Only its owner (the uploader;
	// either player of a mail duel) may. At most REPLAY_KEEP_MAX. The list (replaykeep:<user>) is written first, guarded on
	// the row as read, then `keep` is set on (or removed from) every row the replay is made of, without touching their
	// updated_at: one let go expires when it would have anyway.
	if (action === 'replay-keep') {
		const g = String(body.game || ''), id = String(body.id || ''), keep = body.keep !== false;
		if (!REPLAY_LIB_GAMES.includes(g) || !libIdOk(g, id)) return json({ error: 'bad replay' }, 400);
		let rows = [], owner = null, when = 0;
		if (g === 'mail') {
			const m = await store.get('amatch:' + id);
			if (m && m.status === 'over' && m.game !== 'pokemon') {
				owner = Array.isArray(m.players) && m.players.includes(username) ? username : '';
				when = +m.updatedAt || 0;
				const idx = await store.get('amtape:' + id);
				rows = ['amatch:' + id, ...(idx ? ['amtape:' + id, ...(Array.isArray(idx.segs) ? idx.segs : []).filter((x) => x && Number.isInteger(x.k)).map((x) => 'amtape:' + id + ':' + x.k)] : [])];
			}
		} else {
			const r = await store.get(REPLAY_LIB_PREFIX[g] + id);
			if (r) { owner = r.by; when = +r.when || 0; rows = [REPLAY_LIB_PREFIX[g] + id]; }
			else if (g === 'micasurvivor') {
				// (a MicaSurvivor SESSION: its index row and every segment)
				const ss = await store.get('msurvsess:' + id);
				if (ss) { owner = ss.by; when = +ss.when || 0; rows = ['msurvsess:' + id, ...(Array.isArray(ss.idx) ? ss.idx : []).map((_, k) => 'msurvseg:' + id + ':' + k)]; }
			}
		}
		if (!rows.length) return json({ error: 'not found' }, 404);
		if (owner !== username) return json({ error: 'only its owner can keep a replay' }, 403);
		const KEY = 'replaykeep:' + username;
		let count = 0, landed = false;
		for (let i = 0; i < 6 && !landed; i++) {
			const cur = await store.getWithLength(KEY);
			const pins = cur.value && Array.isArray(cur.value.pins) ? cur.value.pins : [];
			const has = pins.some((p) => p && p.g === g && p.id === id);
			if (keep && !has && pins.length >= REPLAY_KEEP_MAX) return json({ error: 'You can keep up to ' + REPLAY_KEEP_MAX + ' replays: let one go first.', max: REPLAY_KEEP_MAX }, 409);
			const next = keep ? (has ? pins : [{ g, id, label: cleanLibLabel(body.label), when }, ...pins]) : pins.filter((p) => !(p && p.g === g && p.id === id));
			count = next.length;
			if (keep === has || (cur.n == null && !next.length)) { landed = true; break; }   // (already as wanted)
			landed = await store.setIfLength(KEY, next.length ? { pins: next } : null, cur.n);
		}
		if (!landed) return json({ error: 'busy, try again' }, 409);
		for (const k of rows) await store.setKeep(k, keep);
		return json({ ok: true, kept: keep, count, max: REPLAY_KEEP_MAX });
	}

	// "Live now" hub: which friends are in a watchable game right now, with the mode
	// + live watcher count. Read-only — reading cardstate:<f> here does NOT write a
	// heartbeat, so browsing the hub never counts you as watching anyone.
	if (action === 'live-friends') {
		const now = Date.now();
		const live = [];
		const mnow = msurvNow();
		// POOLS (owner, 2026-11-19): what friends have staked on each live game. `ride` notes, per entry, the bet report its
		// state row carries (read here anyway) and the market it names: see the pool step after the loop.
		const ride = new Map();
		for (const f of user.friends) {
			// a MicaSurvivor run (M5 batch 12c): its beacon says so, whatever the presence row says (an unwatched
			// solo run writes no presence); the watcher count comes from its snapshot row, when there is one
			const ml = await msurvLiveOf(store, f, mnow);
			if (ml) {
				// (a guest of a party's 3D run: `watch` is whose run to open, its host's; the watchers are the host's)
				const src = ml.via || f, ms = await store.get('msurvstate:' + src);
				const w = ms && (ml.via || ms.run === ml.run) && mnow - (+ms.ts || 0) < MSURV_STATE_STALE_MS ? ms.watchers || 0 : 0;
				live.push({ username: f, kind: 'micasurvivor', mode: 'micasurvivor', label: ml.label || 'MicaSurvivor', group: ml.group || [], dex: ml.dex || 0, watchers: w, full: w >= SPEC_CAP, ...(ml.via ? { watch: ml.via } : {}) });
				ride.set(live[live.length - 1], { game: 'micasurvivor', rep: ml.bet, host: ml.via || (ml.bet && ml.bet.host) || '' });
				continue;
			}
			const p = await store.get('presence:' + f);
			if (!p || now - p.lastSeen >= ONLINE_MS) continue;
			const st = p.status || '';
			if (st.startsWith('card:')) {
				const cs = await store.get('cardstate:' + f);
				if (!cs || now - cs.ts >= CARDSTATE_MS) continue; // publishing stopped → not watchable
				live.push({ username: f, kind: 'card', mode: st.slice(5), label: p.region || '', watchers: cs.watchers || 0, full: (cs.watchers || 0) >= SPEC_CAP });
				ride.set(live[live.length - 1], { game: 'cards', rep: cs.bet });
			} else if (st.startsWith('battling:')) {
				live.push({ username: f, kind: 'pokemon', matchId: st.slice('battling:'.length), mode: 'pokemon', label: 'Pokémon battle' });
				ride.set(live[live.length - 1], { game: 'overworld', mid: 'v:' + st.slice('battling:'.length) });   // (a live battle between friends: the match is the market)
			} else if (st.startsWith('factory:')) {
				const fs = await store.get('factorystate:' + f);
				if (!fs || now - fs.ts >= CARDSTATE_MS) continue; // publishing stopped → not watchable
				live.push({ username: f, kind: 'factory', mode: 'factory', label: p.region || st.slice('factory:'.length), watchers: fs.watchers || 0, full: (fs.watchers || 0) >= SPEC_CAP });
				ride.set(live[live.length - 1], { game: 'overworld' });
			} else if (st === 'roaming' || st.startsWith('visiting:')) {
				// exploring the overworld: a friend can follow them (world-state). The count is the last snapshot's, when one is fresh.
				const ws = await store.get('worldstate:' + f);
				const w = ws && now - (+ws.ts || 0) < WORLD_STALE_MS ? ws.watchers || 0 : 0;
				live.push({ username: f, kind: 'world', mode: 'world', label: p.region || p.map || 'Exploring', watchers: w, full: w >= SPEC_CAP });
				ride.set(live[live.length - 1], { game: 'overworld' });   // (a wild / trainer battle, a minigame: the overworld's own bet report)
			} else if (st.startsWith('micatro:') || st.startsWith('micatropvp:match:')) {
				const ms = await store.get('micatrostate:' + f);
				if (!ms || ms.over || now - ms.ts >= MICATRO_STALE_MS) continue; // finished / stopped publishing
				live.push({ username: f, kind: 'micatro', mode: 'micatro', label: ms.label || p.region || st.slice('micatro:'.length), watchers: ms.watchers || 0, full: (ms.watchers || 0) >= SPEC_CAP });
				ride.set(live[live.length - 1], { game: 'micatro', rep: ms.bet });
			} else {
				// a solo card game's run (SOLO_LIVE: 'scoundrel:<label>', 'pears:<label>')
				const game = Object.keys(SOLO_LIVE).find((g) => st.startsWith(g + ':'));
				if (!game) continue;
				const ss = await store.get(SOLO_LIVE[game] + f);
				if (!ss || ss.over || now - ss.ts >= MICATRO_STALE_MS) continue; // finished / stopped publishing
				live.push({ username: f, kind: game, mode: game, label: ss.label || p.region || st.slice(game.length + 1), watchers: ss.watchers || 0, full: (ss.watchers || 0) >= SPEC_CAP });
				ride.set(live[live.length - 1], { game, rep: ss.bet });
			}
		}
		// The POOL on each live game (owner, 2026-11-19: "show what's riding on each live game ('1,240 ★ on Ann'), so the
		// big-stakes games stand out"): `pool` = {total, bettors, outcomes: [{label, n}], open, left?} (server/bets.mjs
		// poolSummary), for a game whose market is open or still running. READ-ONLY, and cheap: the market's id comes from
		// the state row read above where it can (a solo run, a Battlecards match, an overworld live battle), else from the
		// player's betcur: pointer; the pointers and then the markets are read in ONE query each (store.getMany), so at most
		// one market row per live friend and two queries in all. Only a market the asker could bet on (a friend's, never one
		// they play in), only totals (never who bet what), and never a settled one.
		if (ride.size && typeof store.getMany === 'function') {
			const want = [];
			for (const [e, r] of ride) {
				const b = r.rep && typeof r.rep === 'object' && typeof r.rep.run === 'string' ? r.rep : null;
				if (!r.mid && b) {
					if (r.game === 'cards' && b.cm) r.mid = 'c:' + b.cm;
					else if (r.game === 'cards' && b.am) r.mid = 'a:' + b.am;
					else if (!(r.game === 'micatro' && b.pvp) && !(r.game === 'pocket' && b.pk) && !(r.game === 'micasurvivor' && r.host && r.host !== e.username)) r.mid = 's:' + r.game + ':' + e.username + ':' + b.run;
				}
				r.b = b;
				if (!r.mid) want.push('betcur:' + r.game + ':' + e.username);   // (a Multiplayer match, a party's guest, the overworld: its pointer)
			}
			try {
				const curs = want.length ? await store.getMany(want) : new Map();
				for (const [e, r] of ride) if (!r.mid) { const c = curs.get('betcur:' + r.game + ':' + e.username); if (c && typeof c.id === 'string') r.mid = c.id; }
				const mids = [...new Set([...ride.values()].map((r) => r.mid).filter(marketIdOk))];
				const ms = mids.length ? await store.getMany(mids.map((id) => 'betm:' + id)) : new Map();
				for (const [e, r] of ride) {
					const m = r.mid && ms.get('betm:' + r.mid);
					if (!m || !maySeePool(m, username, user.friends)) continue;
					const s = m.src || {}, b = r.b;
					// (is it THIS game's market, not an older one the pointer still names?)
					const fits = b ? (s.t === 'solo' ? s.run === b.run || (!!r.host && s.runner === r.host) : [b.pvp, b.pk, b.cm, b.am].includes(s.id))
						: r.mid.startsWith('v:') ? Array.isArray(m.players) && m.players.includes(e.username)
						: Array.isArray(m.players) && m.players.includes(e.username) && mnow - (+m.at || 0) < (m.win || 0) + (m.stale || 15 * 60_000);   // (the overworld's: no report read here, so only a recent one)
					if (!fits) continue;
					const prog = b && s.t !== 'am' && Number.isFinite(+b.prog) ? +b.prog : null;   // (a mail duel's milestone is its match row's: not read here)
					const pool = poolSummary(m, mnow, prog);
					if (pool) e.pool = pool;
				}
			} catch (err) { /* (the pools are a garnish: the live list stands without them) */ }
		}
		return json({ live });
	}

	// ---------- in-battle chat + emotes ----------
	// Rooms: 'm:<matchId>' (card or pokemon match, participants + friend-spectators)
	// or 'u:<username>' (a solo run being spectated: the runner + their friends).
	const EMOTES = new Set(['greetings', 'well_played', 'thanks', 'wow', 'oops', 'threaten', 'laugh', 'clap', 'fire', 'heart', 'cry', 'gg', 'wow2', 'oops2']);
	const CHAT_CAP = 40;
	// a 'spec:<X>' room is the SPECTATOR-ONLY chat for whoever is watching X's game.
	// A spectator = a friend of X who is NOT X and NOT a co-participant in X's live
	// game (so a friend who happens to be X's duel opponent can't read it either).
	const isSpectatorOf = async (X) => {
		if (!X || X === username || !user.friends.includes(X)) return false;
		// Exclude a CO-PARTICIPANT: if the caller is in a live card match that X also
		// plays in, they're a player of X's game, not a spectator. Keyed off the
		// CALLER's own curmatch (set for every human at match start) — robust even when
		// X is the duel guest, who never publishes an `m:` cardstate row to derive from.
		const cur = await store.get('curmatch:' + username);
		if (cur && cur.type === 'card' && cur.id) {
			const cm = await store.get('cardmatch:' + cur.id);
			if (cm && !cm.over) {
				const seats = cm.seats || [{ seat: 0, name: cm.host }, ...(cm.guest ? [{ seat: 1, name: cm.guest }] : [])];
				const humans = cm.humans || seats.filter(s => s.name).map(s => s.name);
				if (humans.includes(X)) return false; // caller and X are in the same live match
			}
		}
		return true;
	};
	// can this user READ the room?
	const dmAllowed = who => who === username || (Array.isArray(user.friends) && user.friends.includes(who)) || isAdmin(username);
	const canChat = async (room) => {
		if (typeof room !== 'string') return false;
		if (room.startsWith('dm:')) return dmAllowed(room.slice(3));
		if (room.startsWith('spec:')) return await isSpectatorOf(room.slice(5)); // spectator-only chat
		if (room.startsWith('u:')) {
			const who = room.slice(2);
			return who === username || user.friends.includes(who);
		}
		if (room.startsWith('m:')) {
			const id = room.slice(2);
			const cm = await store.get('cardmatch:' + id);
			if (cm) return cm.host === username || cm.guest === username
				|| user.friends.includes(cm.host) || user.friends.includes(cm.guest);
			const m = await store.get('match:' + id);
			if (m) return sideOf(m, username) >= 0 || m.sides.some(sd => user.friends.includes(sd.name));
		}
		return false;
	};

	// stricter than canChat: only room PARTICIPANTS may post — friend-SPECTATORS are
	// read-only (they can watch the chat but not talk or emote).
	const canPost = async (room) => {
		if (typeof room !== 'string') return false;
		if (room.startsWith('spec:')) return await isSpectatorOf(room.slice(5)); // spectators post to their own room
		if (room.startsWith('u:')) return room.slice(2) === username; // only the runner posts in their own room
		// dm:<name> is <name>'s DIRECT-MESSAGE inbox (site/topbar.js). DMs used to be
		// posted into the friend's u: room — the runner's live-chat room, which friends
		// may only read — so every DM was refused ("spectators are read-only"). Their
		// own room now: you, a FRIEND (friendship is mutual), or the owner (messages to
		// the playtesters) may post; see canChat/chat-get for who reads what.
		if (room.startsWith('dm:')) return dmAllowed(room.slice(3));
		if (room.startsWith('m:')) {
			const id = room.slice(2);
			const cm = await store.get('cardmatch:' + id);
			if (cm) {
				const seats = cm.seats || [{ seat: 0, name: cm.host }, ...(cm.guest ? [{ seat: 1, name: cm.guest }] : [])];
				const humans = cm.humans || seats.filter(s => s.name).map(s => s.name);
				return humans.includes(username);
			}
			const m = await store.get('match:' + id);
			if (m) return sideOf(m, username) >= 0;
		}
		return false;
	};

	if (action === 'chat-post') {
		const room = String(body.room || '');
		if (!(await canPost(room))) return json({ error: 'spectators are read-only' }, 403);
		const emote = body.emote && EMOTES.has(String(body.emote)) ? String(body.emote) : null;
		const text = emote ? '' : String(body.text || '').slice(0, 140).replace(/[\u0000-\u001f]/g, ' ').trim();
		if (!emote && !text) return json({ error: 'empty message' }, 400);
		const list = (await store.get('chat:' + room)) || [];
		list.push({ from: username, text, emote, ts: Date.now() });
		await store.setJSON('chat:' + room, list.slice(-CHAT_CAP));
		return json({ ok: true });
	}

	if (action === 'chat-get') {
		const room = String(body.room || '');
		if (!(await canChat(room))) return json({ error: 'not in this room' }, 403);
		let list = (await store.get('chat:' + room)) || [];
		// someone else's DM inbox: only the messages YOU sent there (your side of the
		// thread) — never what other people sent them
		if (room.startsWith('dm:') && room.slice(3) !== username) list = list.filter(m => m.from === username);
		const since = +body.since || 0;
		return json({ messages: since ? list.filter(m => m.ts > since) : list.slice(-12), now: Date.now() });
	}

	// ---------- async (correspondence) card matches ----------
	// Play-by-mail 1v1: the match lives server-side and each player takes WHOLE
	// turns whenever they like — no need to be online together. The state of
	// record is the same deterministic engine snapshot live duels publish;
	// client-authoritative like the rest of the test realm. Seat 0 = challenger,
	// seat 1 = accepter (who deals the opening state, having both decks).
	if (action.startsWith('async-')) {
		const AM_MAX_BYTES = 700_000, AM_MAX_PER_USER = 20;
		// a mail match's replay: at most this many turns, and this many characters of packed tape in all
		const AM_TAPE_SEGS = 400, AM_TAPE_BYTES = 40_000_000;
		const amListOf = async name => ((await store.get('amlist:' + name)) || []).filter(x => typeof x === 'string');
		// Pokémon async matches host a REAL server-resolved battle (pvpbattle.js)
		// in `m.pk` instead of a client-published card snapshot: both sides may
		// act at any time and the turn resolves when the second action lands.
		const amWaitingOn = (m, me) => {
			if (m.game !== 'pokemon' || !m.pk || m.pk.over) return m.turn === me;
			const s = m.players.indexOf(me);
			if (s < 0) return false;
			return m.pk.needsSwitch?.[s] ? true : !m.pk.actions?.[s];
		};
		const amSummary = (m, me) => ({
			id: m.id, players: m.players, game: m.game || 'cards',
			status: m.status, turn: m.turn, turnNumber: m.game === 'pokemon' ? (m.pk?.turn || 0) : (m.turnNumber || 0),
			winner: m.winner ?? null, updatedAt: m.updatedAt,
			lines: m.game === 'pokemon' ? (m.pk?.events || []) : (m.lines || []),
			yourTurn: m.status === 'active' && amWaitingOn(m, me),
			yourInvite: m.status === 'invited' && m.players[1] === me,
		});

		// correspondence format: countering is banned — reject a cards deck that
		// carries any banned id (server/correspondence-bans.json, generated)
		const CORR_BAN_SET = new Set(CORR_BANS);
		const corrBanned = party => {
			const deck = party && Array.isArray(party.deck) ? party.deck : [];
			const bad = [...new Set(deck.filter(cid => CORR_BAN_SET.has(cid)))];
			return bad.length ? `deck is not correspondence-legal — countering cards are banned in play-by-mail (${bad.slice(0, 3).join(', ')}${bad.length > 3 ? '…' : ''})` : null;
		};

		if (action === 'async-create') {
			const to = String(body.to || '').trim().toLowerCase();
			if (!user.friends.includes(to)) return json({ error: 'not your friend' }, 403);
			if (!(await store.get(to))) return json({ error: 'no such player' }, 404);
			const mine = await amListOf(username);
			if (mine.length >= AM_MAX_PER_USER) return json({ error: 'too many async matches — finish or resign some first' }, 400);
			const id = randCode() + randCode();
			const game = body.game === 'pokemon' ? 'pokemon' : 'cards';
			if (game === 'cards') {
				const bad = corrBanned(body.party);
				if (bad) return json({ error: bad }, 400);
			}
			// a pokemon challenge carries the challenger's PARTY (mons), a card
			// challenge their deck; both ride the same `party` field from the lobby
			const m = {
				id, players: [username, to], game, decks: [body.party || null, null],
				status: 'invited', snap: null, pk: null, turn: null, turnNumber: 0, winner: null,
				lines: [], createdAt: Date.now(), updatedAt: Date.now(),
			};
			if (game === 'pokemon' && !Array.isArray(body.party)) return json({ error: 'send a party' }, 400);
			await store.setJSON('amatch:' + id, m);
			await store.setJSON('amlist:' + username, [...mine, id]);
			await store.setJSON('amlist:' + to, [...(await amListOf(to)), id]);
			return json({ ok: true, match: amSummary(m, username) });
		}

		if (action === 'async-list') {
			const ids = await amListOf(username);
			const out = [], live = [];
			for (const mid of ids.slice(-40)) {
				const m = await store.get('amatch:' + mid);
				if (!m) continue;
				live.push(mid);
				out.push(amSummary(m, username));
			}
			if (live.length !== ids.length) await store.setJSON('amlist:' + username, live);
			out.sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
			return json({ matches: out, yourTurn: out.filter(m => m.yourTurn || m.yourInvite).length });
		}

		const id = String(body.id || '');
		const m = await store.get('amatch:' + id);
		if (!m || !m.players.includes(username)) return json({ error: 'not your match' }, 404);

		if (action === 'async-get') return json({ match: m, you: m.players.indexOf(username) });

		if (action === 'async-accept') {
			if (m.players[1] !== username) return json({ error: 'not your invite' }, 403);
			if (m.status !== 'invited') return json({ error: 'already started' }, 400);
			if (m.game === 'pokemon' && !Array.isArray(body.party)) return json({ error: 'send a party' }, 400);
			if (m.game === 'cards') {
				const bad = corrBanned(body.party);
				if (bad) return json({ error: bad }, 400);
			}
			m.decks[1] = body.party || null;
			m.status = 'active';
			// pokemon: the server builds the authoritative battle right here — no
			// client ever deals or publishes state for it
			if (m.game === 'pokemon') m.pk = createMatch(id, m.players[0], m.decks[0] || [], m.players[1], m.decks[1] || []);
			m.updatedAt = Date.now();
			await store.setJSON('amatch:' + id, m);
			return json({ ok: true, match: m, you: 1 });
		}

		// pokemon: submit this side's action for the current turn. Both players
		// may act whenever; the turn resolves the moment the second one lands.
		if (action === 'async-act') {
			// (guarded on the row's `rev`: both players acting at the same instant used to lose one action, and the turn
			// then waited for ever. The loser of the race reads the match again and is applied to it.)
			let mm = m;
			for (let i = 0; i < 6; i++) {
				if (i) { mm = await store.get('amatch:' + id); if (!mm) return json({ error: 'not your match' }, 404); }
				if (mm.game !== 'pokemon') return json({ error: 'not a pokemon match' }, 400);
				if (mm.status !== 'active' || !mm.pk) return json({ error: 'match is not active' }, 400);
				const s = mm.players.indexOf(username);
				const act = body.act || {};
				if (mm.pk.over) return json({ ok: true, match: mm, you: s });
				if (act.kind === 'replace') replaceFainted(mm.pk, s, +act.partyIdx);
				else if (act.kind === 'forfeit') {
					mm.pk.over = true; mm.pk.winner = 1 - s;
					mm.pk.events = [`${username} forfeited. ${mm.players[1 - s]} wins!`];
					mm.pk.seq++;
				} else {
					if (mm.pk.needsSwitch?.[s]) return json({ error: 'choose a replacement first' }, 400);
					if (mm.pk.actions?.[s]) return json({ error: 'you already moved this turn' }, 400);
					submitAction(mm.pk, s, act);
				}
				if (mm.pk.over) {
					mm.status = 'over';
					mm.turn = null;
					mm.winner = mm.pk.winner == null ? null : mm.players[mm.pk.winner];
				}
				mm.updatedAt = Date.now();
				const was = mm.rev | 0; mm.rev = was + 1;
				if (await store.setIfRev('amatch:' + id, mm, was)) {
					if (mm.status === 'over') await bets.check('a:' + id).catch(() => null);   // (spectator bets: the server's result settles them)
					return json({ ok: true, match: mm, you: s });
				}
			}
			return json({ error: 'busy: try again' }, 409);
		}

		if (action === 'async-move') {
			if (m.game === 'pokemon') return json({ error: 'pokemon matches use async-act' }, 400);
			if (m.status !== 'active') return json({ error: 'match is not active' }, 400);
			// the opening deal (no snap yet) comes from the accepter's build;
			// after that, only the player to move may publish
			if (m.snap && m.turn !== username) return json({ error: 'not your turn' }, 403);
			if (!m.snap && m.players[1] !== username) return json({ error: 'the accepter deals the opening state' }, 403);
			const snap = body.snap;
			if (!snap || JSON.stringify(snap).length > AM_MAX_BYTES) return json({ error: 'bad snapshot' }, 400);
			const turnTo = String(body.turnTo || '');
			if (!body.over && !m.players.includes(turnTo)) return json({ error: 'bad turnTo' }, 400);
			m.snap = snap;
			m.turnNumber = (m.turnNumber || 0) + 1;
			m.lines = Array.isArray(body.lines) ? body.lines.slice(0, 24).map(l => String(l).slice(0, 220)) : [];
			m.updatedAt = Date.now();
			if (body.over) {
				m.status = 'over';
				m.turn = null;
				m.winner = m.players.includes(String(body.winner)) ? String(body.winner) : null;
			} else m.turn = turnTo;
			await store.setJSON('amatch:' + id, m);
			return json({ ok: true, match: amSummary(m, username) });
		}

		// one turn's replay tape (the frames the mover's page recorded this visit), sent just before its async-move.
		// Stored beside the match: amtape:<id> = {segs: [{k, by, turn, frames, bytes}]} and amtape:<id>:<k> = {code},
		// k = the number of moves before it, so a retried send replaces its own segment. Read back by amreplay-get.
		if (action === 'async-tape-put') {
			if (m.game === 'pokemon') return json({ error: 'pokemon matches have no tape' }, 400);
			if (m.status !== 'active') return json({ error: 'match is not active' }, 400);
			if (m.snap && m.turn !== username) return json({ error: 'not your turn' }, 403);
			if (!m.snap && m.players[1] !== username) return json({ error: 'the accepter deals the opening state' }, 403);
			const code = String(body.code || '');
			if (code.length > REPLAY_MAX_BYTES || !/^[GR]1\.[A-Za-z0-9_-]+$/.test(code)) return json({ error: 'bad replay' }, 400);
			const k = m.turnNumber | 0;
			const idx = (await store.get('amtape:' + id)) || { segs: [] };
			if (!Array.isArray(idx.segs)) idx.segs = [];
			const others = idx.segs.filter(s => s.k !== k);
			const bytes = others.reduce((n, s) => n + (+s.bytes || 0), 0) + code.length;
			if (others.length >= AM_TAPE_SEGS || bytes > AM_TAPE_BYTES) return json({ error: 'replay is full' }, 413);
			await store.setJSON('amtape:' + id + ':' + k, { code });
			idx.segs = [...others, { k, by: username, turn: Math.max(0, Math.min(99999, Math.floor(+body.turn) || 0)), frames: Math.max(0, Math.min(100000, Math.floor(+body.frames) || 0)), bytes: code.length }].sort((a, b) => a.k - b.k);
			idx.when = Date.now();
			await store.setJSON('amtape:' + id, idx);
			return json({ ok: true, k });
		}

		if (action === 'async-resign') {
			if (m.status === 'over') return json({ ok: true, match: amSummary(m, username) });
			// cancelling an un-accepted invite has no loser; resigning a live match does
			m.winner = m.status === 'active' ? m.players.find(q => q !== username) : null;
			if (m.pk && !m.pk.over) {
				m.pk.over = true;
				m.pk.winner = 1 - m.players.indexOf(username);
				m.pk.events = [`${username} forfeited. ${m.winner} wins!`];
				m.pk.seq++;
			}
			m.status = 'over';
			m.turn = null;
			m.updatedAt = Date.now();
			await store.setJSON('amatch:' + id, m);
			await bets.check('a:' + id).catch(() => null);   // (spectator bets: the server's result settles them)
			return json({ ok: true, match: amSummary(m, username) });
		}

		return json({ error: 'unknown async action' }, 400);
	}

	// ---------- live battles (server-authoritative PvP) ----------
	const CHALLENGE_MS = 60_000, MATCH_MS = 30 * 60_000;

	// send a challenge to a friend (carries your party/deck snapshot)
	if (action === 'challenge') {
		const to = String(body.to || '');
		if (!user.friends.includes(to)) return json({ error: 'not your friend' }, 403);
		const list = ((await store.get('challenge:' + to)) || []).filter(c => Date.now() - c.ts < CHALLENGE_MS && c.from !== username);
		list.push({ from: username, type: String(body.battleType || 'pokemon'), party: body.party || null, ts: Date.now() });
		await store.setJSON('challenge:' + to, list);
		return json({ ok: true });
	}

	// my incoming challenges (fresh only)
	if (action === 'challenges') {
		const list = ((await store.get('challenge:' + username)) || []).filter(c => Date.now() - c.ts < CHALLENGE_MS);
		return json({ challenges: list.map(c => ({ from: c.from, type: c.type })) });
	}

	if (action === 'decline-challenge') {
		const from = String(body.from || '');
		const list = ((await store.get('challenge:' + username)) || []).filter(c => c.from !== from);
		await store.setJSON('challenge:' + username, list);
		return json({ ok: true });
	}

	// accept: build the match, tell the challenger where to find it
	if (action === 'accept-challenge') {
		const from = String(body.from || '');
		const list = (await store.get('challenge:' + username)) || [];
		const ch = list.find(c => c.from === from && Date.now() - c.ts < CHALLENGE_MS);
		if (!ch) return json({ error: 'that challenge expired' }, 404);
		await store.setJSON('challenge:' + username, list.filter(c => c.from !== from));
		const matchId = randCode() + randCode();
		if (ch.type === 'card') {
			// host-authoritative card duel: the challenger (host) runs the real
			// engine as player 0, the accepter (guest) is player 1 and relays
			// intents. This blob is just the config both sides boot from.
			const cm = {
				id: matchId, type: 'card',
				host: from, guest: username,
				hostDeck: (ch.party?.deck) || null, hostClass: (ch.party?.classId) || null,
				hostCommander: (ch.party?.commander) || null, hostCompanion: (ch.party?.companion) || null,
				guestDeck: (body.party?.deck) || null, guestClass: (body.party?.classId) || null,
				guestCommander: (body.party?.commander) || null, guestCompanion: (body.party?.companion) || null,
				over: false, winner: null, createdAt: Date.now(), lastActive: Date.now(),
			};
			await store.setJSON('cardmatch:' + matchId, cm);
			await store.setJSON('ready:' + from, { matchId, type: 'card', ts: Date.now() });
			// remember each player's active match so a refresh can rejoin it
			await store.setJSON('curmatch:' + from, { id: matchId, type: 'card', ts: Date.now() });
			await store.setJSON('curmatch:' + username, { id: matchId, type: 'card', ts: Date.now() });
			return json({ matchId, cardmatch: cm });
		}
		let match;
		if (ch.type === 'pokemon') {
			match = createMatch(matchId, from, ch.party || [], username, body.party || []);
		} else {
			return json({ error: 'only pokemon and card battles are live' }, 400);
		}
		match.lastActive = Date.now();
		match.createdAt = match.lastActive;   // (spectator bets: the betting window opens here)
		await store.setJSON('match:' + matchId, match);
		await store.setJSON('ready:' + from, { matchId, ts: Date.now() });
		await store.setJSON('curmatch:' + from, { id: matchId, type: 'pokemon', ts: Date.now() });
		await store.setJSON('curmatch:' + username, { id: matchId, type: 'pokemon', ts: Date.now() });
		return json({ matchId, match });
	}

	// ---------- player-to-player trade: the site's one trading system (server/trade.mjs) ----------
	// Two friends, a live window (the request comes through the challenge inbox, type 'trade'), anything collectible
	// for anything collectible: Battlecards cards and packs, Pocket Enhanced cards and packs, overworld Pokemon and
	// items. An accepted trade is carried out as a state machine whose every step is one guarded write on one row
	// (things are held in their owner's own row, then swapped), so a request that dies leaves nothing lost or doubled.
	// NAMING: trade-open / trade-update, not trade-accept / trade-offer, which are the Pokemon mailbox-trade actions
	// dispatched earlier in this file.
	// SELLING for stars (server/sell.mjs): the same holds as a trade, then the stars. 30 a minute an account.
	if (['inv-sell', 'inv-sell-undo', 'inv-sale', 'inv-sell-deposit'].includes(action)) {
		// (a sale and a take-back are limited; looking, and a device saying it has handed its things over, always get through)
		if ((action === 'inv-sell' || action === 'inv-sell-undo') && !(await rateLimit(store, 'sell:' + username, 30, 60_000))) return json({ error: 'slow down' }, 429);
		return handleSell({ action, body, store, username, json, now: Date.now(), maxOwned: MAX_OWNED_COPIES, randCode });
	}
	if (['trade-open', 'trade-mine', 'trade-poll', 'trade-update', 'trade-lock', 'trade-cancel', 'trade-deposit', 'trade-box', 'trade-box-ack'].includes(action)) {
		return handleTrade({ action, body, store, username, json, now: Date.now(), maxOwned: MAX_OWNED_COPIES, randCode, challengeMs: CHALLENGE_MS, bcRarity: id => (POOL[id] ? POOL[id][0] : null) });
	}

	// on boot, a client asks whether it has a battle to rejoin. Lazily clears a
	// pointer to a match that's finished or gone.
	if (action === 'my-current-match') {
		const cur = await store.get('curmatch:' + username);
		if (!cur) return json({ match: null });
		const blob = cur.type === 'card'
			? await store.get('cardmatch:' + cur.id)
			: await store.get('match:' + cur.id);
		if (!blob || blob.over) { await store.setJSON('curmatch:' + username, null); return json({ match: null }); }
		return json({ match: { id: cur.id, type: cur.type } });
	}

	// leave/forfeit the current match (declining a rejoin): hand the opponent the win
	if (action === 'leave-match') {
		const id = String(body.id || ''), type = String(body.type || '');
		if (type === 'card') {
			const cm = await store.get('cardmatch:' + id);
			if (cm && !cm.over && (cm.host === username || cm.guest === username)) {
				cm.over = true; cm.winner = cm.host === username ? 1 : 0; cm.abandoned = true;
				await store.setJSON('cardmatch:' + id, cm);
			}
		} else {
			const m = await store.get('match:' + id);
			const side = m ? sideOf(m, username) : -1;
			if (m && !m.over && side >= 0) {
				m.over = true; m.winner = 1 - side;
				m.events = [`${username} left. ${m.sides[1 - side].name} wins!`]; m.seq++;
				await store.setJSON('match:' + id, m);
				await bets.check('v:' + id).catch(() => null);   // (spectator bets: the server's result settles them)
			}
		}
		await store.setJSON('curmatch:' + username, null);
		return json({ ok: true });
	}

	// challenger polls for the match created when their challenge is accepted
	if (action === 'my-match') {
		const ready = await store.get('ready:' + username);
		if (ready && Date.now() - ready.ts < CHALLENGE_MS) {
			await store.setJSON('ready:' + username, null);
			return json({ matchId: ready.matchId, type: ready.type || 'pokemon' });
		}
		return json({ matchId: null });
	}

	// ---------- live card duel relay (host-authoritative) ----------
	// config both sides boot from; participants + their friends (spectators) read
	if (action === 'card-match') {
		const cm = await store.get('cardmatch:' + String(body.id || ''));
		if (!cm) return json({ error: 'no such match' }, 404);
		// seats[] is the N-player shape; older/rematch matches only have host/guest
		const seats = cm.seats || [{ seat: 0, name: cm.host }, ...(cm.guest ? [{ seat: 1, name: cm.guest }] : [])];
		const humans = cm.humans || seats.filter(s => s.name).map(s => s.name);
		const mySeat = seats.find(s => s.name === username);
		const isPlayer = !!mySeat;
		if (!isPlayer && !humans.some(h => user.friends.includes(h)))
			return json({ error: 'not allowed to watch' }, 403);
		return json({ cardmatch: cm, role: cm.host === username ? 'host' : isPlayer ? 'guest' : 'spectator', seat: mySeat ? mySeat.seat : null });
	}

	// host publishes the authoritative board; also mirrored to cardstate:<host>
	// so the existing spectation channel can watch a live duel too
	if (action === 'card-publish') {
		const id = String(body.id || '');
		const cm = await store.get('cardmatch:' + id);
		if (!cm) return json({ error: 'no such match' }, 404);
		if (cm.host !== username) return json({ error: 'only the host publishes' }, 403);
		await store.setJSON('alive:' + id + ':host', Date.now()); // publishing proves the host is here
		if (body.over) { cm.over = true; cm.winner = body.winner ?? null; await store.setJSON('cardmatch:' + id, cm); }
		const now = Date.now();
		// aggregate watchers across EVERY participant (spectators may watch the host OR
		// a guest), so both players see everyone watching the game — not just their own
		const seats = cm.seats || [{ seat: 0, name: cm.host }, ...(cm.guest ? [{ seat: 1, name: cm.guest }] : [])];
		const humans = cm.humans || seats.filter(s => s.name).map(s => s.name);
		const watcherNames = (await aggregateWatchers(store, humans, now)).slice(0, SPEC_CAP);
		const watchers = watcherNames.length;
		const payload = { snapshot: body.snapshot || null, mode: 'pvp', label: String(body.label || 'Card Duel').slice(0, 48), room: 'm:' + id, seq: +body.seq || 0, ts: now, stats: body.stats || null, over: !!cm.over, winner: cm.winner ?? null, watchers, watcherNames };
		await store.setJSON('cardmatchstate:' + id, payload);
		// (spectator bets, stage 2: the host's row names this match, so a friend of the host bets on it; the match row decides)
		const cpBet = body.bet ? bets.cleanReport({ ...body.bet, run: id, cm: id, res: null }, ((await store.get('cardstate:' + username)) || {}).bet, msurvNow(), { mode: 'pvp' }) : null;
		await store.setJSON('cardstate:' + username, cpBet ? { ...payload, bet: cpBet } : payload); // spectators
		const pvOld = await oldPresenceFor(store, username, now);   // (go-live alerts)
		await store.setJSON('presence:' + username, {
			name: username, map: '', x: 0, y: 0, facing: 'down',
			status: 'card:pvp', region: String(body.label || 'Card Duel'), lastSeen: now,
		});
		await goLiveCheck(store, user, username, pvOld, 'card:pvp', String(body.label || 'Card Duel').slice(0, 48), now);
		const cpRiding = cpBet ? await bets.onPublish('cards', username, cpBet, !!cm.over, false).catch(() => null) : null;
		return json({ ok: true, watchers, watcherNames, ...(cpRiding ? { riding: cpRiding.riding, bettors: cpRiding.bettors } : {}) });
	}

	// guest/spectator reads the current board
	if (action === 'card-poll') {
		const id = String(body.id || '');
		const cm = await store.get('cardmatch:' + id);
		if (!cm) return json({ error: 'no such match' }, 404);
		const now = Date.now();
		const seats = cm.seats || [{ seat: 0, name: cm.host }, ...(cm.guest ? [{ seat: 1, name: cm.guest }] : [])];
		const mySeat = seats.find(s => s.name === username);
		// authz (same gate as card-match): only a PARTICIPANT or a friend of one may read
		// the board — the match id is not a capability, so a stranger who learns it must not.
		const pollHumans = cm.humans || seats.filter(s => s.name).map(s => s.name);
		if (!mySeat && !pollHumans.some(h => user.friends.includes(h))) return json({ error: 'not allowed to watch' }, 403);
		// a non-host human polling proves its seat is here; only the host runs the
		// engine, so if the host stopped publishing the match is over (1v1: the lone
		// remaining human wins by abandonment; FFA: no winner — nobody can continue)
		if (mySeat && mySeat.seat !== 0 && !cm.over) {
			await store.setJSON('alive:' + id + ':seat' + mySeat.seat, now);
			const hostAlive = await store.get('alive:' + id + ':host');
			if (hostAlive && now - hostAlive > ABANDON_MS) {
				cm.over = true; cm.abandoned = true;
				cm.winner = (cm.size && cm.size > 2) ? null : mySeat.seat;
				await store.setJSON('cardmatch:' + id, cm);
			}
		}
		const cs = await store.get('cardmatchstate:' + id);
		const tail = { over: cm.over, winner: cm.winner, abandoned: !!cm.abandoned, seat: mySeat ? mySeat.seat : null };
		if (!cs || now - cs.ts > CARDSTATE_MS) return json({ snapshot: null, ...tail });
		// DELTA: if the caller already has this seq, skip re-sending the snapshot — but
		// ALWAYS include the tail (over/winner/abandoned) so abandonment is still detected
		if (body.seq != null && +body.seq === (cs.seq | 0)) {
			return json({ unchanged: true, seq: cs.seq, watchers: cs.watchers, watcherNames: cs.watcherNames, ...tail });
		}
		return json({ ...cs, ...tail });
	}

	// rematch lobby on a finished match (1v1 OR N-player FFA): humans opt in with
	// op:'offer'; a deterministic minter (the lowest-original-seat joiner = the new
	// host) mints a fresh cardmatch reusing each rejoined human's seat/deck and
	// backfilling AI for anyone who didn't return, once >=2 have joined AND either
	// everyone present has joined or a short grace has passed. 1v1 is the special
	// case where "everyone present" = both, so it still mints the instant both join.
	if (action === 'duel-rematch') {
		const REMATCH_MS = 120_000;   // a join is valid for this long
		const GRACE_MS = 12_000;      // wait this long for stragglers before AI-backfilling
		const id = String(body.id || ''), op = String(body.op || 'poll');
		const cm = await store.get('cardmatch:' + id);
		if (!cm) return json({ error: 'no such match' }, 404);
		const seats = cm.seats || [{ seat: 0, name: cm.host }, ...(cm.guest ? [{ seat: 1, name: cm.guest }] : [])];
		const humans = cm.humans || seats.filter(s => s.name).map(s => s.name);
		if (!humans.includes(username)) return json({ error: 'not your duel' }, 403);
		const size = cm.size || seats.length || 2;
		const origSeat = n => { const s = seats.find(x => x.name === n); return s ? s.seat : 99; };
		// expire a stale lobby
		if (cm.rematchTs && Date.now() - cm.rematchTs > REMATCH_MS && !cm.rematchMatchId) { cm.rematchJoined = []; }
		let joined = Array.isArray(cm.rematchJoined) ? cm.rematchJoined.filter(n => humans.includes(n)) : [];

		if (op === 'offer' && !cm.rematchMatchId && !joined.includes(username)) {
			if (!joined.length) cm.rematchTs = Date.now();
			joined.push(username);
			cm.rematchJoined = joined;
			await store.setJSON('cardmatch:' + id, cm);
		}

		// mint conditions — evaluated on both offer and poll so the grace timer fires
		const bySeat = [...joined].sort((a, b) => origSeat(a) - origSeat(b)); // new-host first
		const everyonePresent = joined.length >= humans.length;
		const graceUp = cm.rematchTs && Date.now() - cm.rematchTs > GRACE_MS;
		const ready = joined.length >= 2 && (everyonePresent || graceUp);
		const iAmMinter = bySeat[0] === username; // only the new host mints (race-free)

		if (cm.rematchMatchId) return json({ matchId: cm.rematchMatchId, rematchMatchId: cm.rematchMatchId, joined, humans });
		if (ready && iAmMinter) {
			const origByName = {}; for (const s of seats) if (s.name) origByName[s.name] = s;
			const newId = randCode() + randCode();
			const ns = [];
			for (let sidx = 0; sidx < size; sidx++) {
				const hn = bySeat[sidx];
				if (hn) { const o = origByName[hn] || {}; ns.push({ seat: sidx, name: hn, ai: false, deck: o.deck || cm.hostDeck || null, classId: o.classId ?? cm.hostClass ?? null, commander: o.commander || null, companion: o.companion || null }); }
				else { const ai = await pickAiDeck(store, null); ns.push({ seat: sidx, name: null, ai: true, aiName: botName(ai), deck: ai.deck, classId: ai.classId, commander: ai.commander || null, companion: ai.companion || null }); }
			}
			const humanNames = ns.filter(s => !s.ai).map(s => s.name);
			const ncm = {
				id: newId, type: 'card', size, seats: ns, host: ns[0].name, humans: humanNames, guest: humanNames[1] || null,
				hostDeck: ns[0].deck, hostClass: ns[0].classId, hostCommander: ns[0].commander, hostCompanion: ns[0].companion,
				guestDeck: ns[1] ? ns[1].deck : null, guestClass: ns[1] ? ns[1].classId : null, guestCommander: ns[1] ? ns[1].commander : null, guestCompanion: ns[1] ? ns[1].companion : null,
				over: false, winner: null, createdAt: Date.now(), lastActive: Date.now(), rematchOf: id,
			};
			await store.setJSON('cardmatch:' + newId, ncm);
			for (const hn of humanNames) await store.setJSON('curmatch:' + hn, { id: newId, type: 'card', ts: Date.now() });
			cm.rematchMatchId = newId; await store.setJSON('cardmatch:' + id, cm);
			return json({ matchId: newId, rematchMatchId: newId, joined, humans });
		}
		return json({ offered: joined.includes(username), joined, humans, rematchMatchId: null });
	}

	// a guest queues an action intent; the host drains and applies them. The seat
	// is stamped from the sender's identity (a client can't spoof another seat).
	if (action === 'card-act') {
		const id = String(body.id || '');
		const cm = await store.get('cardmatch:' + id);
		if (!cm) return json({ error: 'no such match' }, 404);
		const seats = cm.seats || [{ seat: 0, name: cm.host }, ...(cm.guest ? [{ seat: 1, name: cm.guest }] : [])];
		const mine = seats.find(s => s.name === username);
		if (!mine || mine.seat === 0) return json({ error: 'only a guest relays intents' }, 403);
		// the intent is a small action descriptor — an object, not an array or blob;
		// reject junk and bound the row so a guest can't stuff arbitrary data into KV
		const intent = body.intent;
		if (!intent || typeof intent !== 'object' || Array.isArray(intent) || JSON.stringify(intent).length > INTENT_MAX_BYTES) return json({ error: 'bad intent' }, 400);
		// each intent is its OWN row — a shared list would DROP a move when two guests
		// relay at the same instant (both read the list, both append, last write wins).
		// The key sorts by (seat, client seq) so the host drains each guest's moves in
		// the order it made them, regardless of network reordering.
		const seq = String(Math.max(0, Math.min(999999, parseInt(body.seq, 10) || 0))).padStart(6, '0');
		await store.setJSON(`cardintent:${id}:${mine.seat}_${seq}`, { intent, seat: mine.seat });
		return json({ ok: true });
	}

	// host drains the guests' queued intents (returns seat-tagged + clears them).
	// Aliveness: 1v1 keeps the old "host wins if the guest vanished" (oppGone); an
	// FFA reports any silent human seat as stale so the host auto-pilots it (AI).
	if (action === 'card-drain') {
		const id = String(body.id || '');
		const cm = await store.get('cardmatch:' + id);
		if (!cm) return json({ error: 'no such match' }, 404);
		if (cm.host !== username) return json({ error: 'only the host drains' }, 403);
		const now = Date.now();
		await store.setJSON('alive:' + id + ':host', now); // draining also proves the host is here
		const seats = cm.seats || [{ seat: 0, name: cm.host }, ...(cm.guest ? [{ seat: 1, name: cm.guest }] : [])];
		const twoP = !(cm.size && cm.size > 2);
		let oppGone = false; const staleSeats = [];
		if (!cm.over) {
			for (const s of seats) {
				if (s.seat === 0 || !s.name) continue;
				const a = await store.get('alive:' + id + ':seat' + s.seat);
				if (a && now - a > ABANDON_MS) { if (twoP) { cm.over = true; cm.winner = 0; cm.abandoned = true; oppGone = true; } else staleSeats.push(s.seat); }
			}
			if (oppGone) await store.setJSON('cardmatch:' + id, cm);
		}
		const rows = await store.list(`cardintent:${id}:`); // ordered by key = (seat, seq)
		if (rows.length) await store.deleteKeys(rows.map(r => r.key)); // delete exactly what we drained — a row added meanwhile survives for the next drain
		return json({ intents: rows.map(r => ({ ...(r.value.intent || {}), seat: r.value.seat ?? 1 })), oppGone, staleSeats, over: !!cm.over });
	}

	// poll a match (participants play; friends may spectate)
	if (action === 'match') {
		const id = String(body.id || '');
		const m = await store.get('match:' + id);
		if (!m) return json({ error: 'no such match' }, 404);
		const side = sideOf(m, username);
		if (side < 0) {
			// spectators must be a friend of a participant
			const ok = m.sides.some(sd => user.friends.includes(sd.name));
			if (!ok) return json({ error: 'not allowed to watch' }, 403);
			return json({ match: m, side });
		}
		// participant liveness: polling proves you're here; if the opponent went
		// silent, you win by abandonment
		if (!m.over) {
			const now = Date.now();
			await store.setJSON('alive:' + id + ':' + side, now);
			const opp = await store.get('alive:' + id + ':' + (1 - side));
			if (opp && now - opp > ABANDON_MS) {
				m.over = true; m.winner = side;
				m.events = [`${m.sides[1 - side].name} left the battle. ${m.sides[side].name} wins!`];
				m.seq++; m.lastActive = now;
				await store.setJSON('match:' + id, m);
				await bets.check('v:' + id).catch(() => null);   // (spectator bets: the server's result settles them)
			}
		}
		// (spectator bets: a player's page asks now and then what its friends have riding on this match, for its badge)
		const vRiding = body.bets ? await bets.ridingOf('overworld', username, 'v:' + id).catch(() => null) : null;
		return json({ match: m, side, ...(body.bets ? { riding: vRiding ? vRiding.riding : 0, bettors: vRiding ? vRiding.bettors : 0 } : {}) });
	}

	// submit an action; the server resolves the turn when both are in
	if (action === 'match-action') {
		const id = String(body.id || '');
		// (guarded on the row's `rev`, as async-act: two moves at the same instant used to lose one)
		for (let i = 0; i < 6; i++) {
			const m = await store.get('match:' + id);
			if (!m) return json({ error: 'no such match' }, 404);
			const side = sideOf(m, username);
			if (side < 0) return json({ error: 'you are not in this match' }, 403);
			if (m.over) return json({ match: m, side });
			const act = body.act || {};
			if (act.kind === 'replace') replaceFainted(m, side, +act.partyIdx);
			else if (act.kind === 'forfeit') { m.over = true; m.winner = 1 - side; m.events = [`${username} forfeited. ${m.sides[1 - side].name} wins!`]; m.seq++; }
			else submitAction(m, side, act);
			m.lastActive = Date.now();
			const was = m.rev | 0; m.rev = was + 1;
			if (await store.setIfRev('match:' + id, m, was)) {
				if (m.over) await bets.check('v:' + id).catch(() => null);   // (spectator bets: the server's result settles them)
				return json({ match: m, side });
			}
		}
		return json({ error: 'busy: try again' }, 409);
	}

	// grant the caller a full playset of every collectible card (2 of each, 1 of
	// each Legendary). Restricted to the realm owner (isAdmin — MP_ADMINS env).
	if (action === 'grant-all') {
		if (!isAdmin(username)) return json({ error: 'not allowed' }, 403);
		for (const [id, [rarity]] of Object.entries(POOL)) {
			const cap = rarity === 'legendary' ? MAX_LEGENDARY_COPIES : MAX_COPIES;
			user.collection[id] = Math.max(user.collection[id] || 0, cap);
		}
		await store.setJSON(username, user);
		return json({ granted: Object.keys(POOL).length, state: publicState(user, username) });
	}

	// ---------- daily quests ----------
	if (action === 'quests') {
		const now = Date.now();
		if (ensureDailyQuests(user, username, now)) await store.setJSON(username, user);
		const resetsInMs = (Math.floor(now / DAY_MS) + 1) * DAY_MS - now;
		return json({ quests: user.quests.list, resetsInMs, streak: streakInfo(user, now) });
	}
	// claim the once-per-day streak reward
	if (action === 'streak-claim') {
		const now = Date.now(), day = Math.floor(now / DAY_MS);
		const st = user.streak || { count: 0, lastClaimDay: -1 };
		if (st.lastClaimDay === day) return json({ error: 'already claimed today', streak: streakInfo(user, now) });
		st.count = st.lastClaimDay === day - 1 ? (st.count || 0) + 1 : 1; // continue, else restart
		st.lastClaimDay = day;
		user.streak = st;
		accruePacks(user, now);
		const reward = streakReward(st.count);
		const add = Math.min(reward, PACK_INBOX_CAP - (user.packInbox || 0));
		user.packInbox = (user.packInbox || 0) + add;
		await store.setJSON(username, user);
		return json({ streak: streakInfo(user, now), reward: add, packInbox: user.packInbox });
	}
	// the game reports the cards you play + match wins here
	if (action === 'quest-event') {
		const now = Date.now();
		let changed = ensureDailyQuests(user, username, now);
		const events = Array.isArray(body.events) ? body.events.slice(0, 80) : [];
		for (const ev of events) if (ev && typeof ev === 'object' && applyQuestEvent(user, ev)) changed = true;
		if (changed) await store.setJSON(username, user);
		return json({ quests: user.quests.list });
	}
	// claim a finished quest — its reward packs drop into the 12h pack inbox
	if (action === 'claim-quest') {
		const now = Date.now();
		ensureDailyQuests(user, username, now);
		const q = user.quests.list.find(x => x.id === String(body.id || ''));
		if (!q) return json({ error: 'no such quest' }, 404);
		if (q.claimed) return json({ error: 'already claimed' }, 400);
		if (q.progress < q.target) return json({ error: 'not finished yet' }, 400);
		q.claimed = true;
		accruePacks(user, now);
		const add = Math.min(q.reward || 1, PACK_INBOX_CAP - (user.packInbox || 0));
		user.packInbox = (user.packInbox || 0) + add;
		await store.setJSON(username, user);
		return json({ quests: user.quests.list, reward: add, packInbox: user.packInbox });
	}

	// ---------- matchmaking ----------
	if (action === 'matchmake-join') {
		const party = body.party || {};
		const err = deckError(party.classId, party.deck, effectiveCollection(user)) || loadoutError(party.classId, party.commander, party.companion);
		if (err) return json({ error: err }, 400);
		const size = Math.max(2, Math.min(8, parseInt(body.size, 10) || 2)); // table size 2-8 (FFA); empty seats fill with AI
		const now = Date.now();
		const q = ((await store.get('mm:queue')) || []).filter(e => e.name !== username && now - (e.poll || e.ts) < MM_STALE_MS);
		q.push({ name: username, party: { deck: party.deck.map(String), classId: party.classId, commander: party.commander || null, companion: party.companion || null }, size, ts: now, poll: now });
		await store.setJSON('mm:queue', q);
		await store.setJSON('mm:matched:' + username, null); // clear any stale pairing
		await harvestDeck(store, party);                     // grow the AI deck pool
		return json({ ok: true });
	}
	if (action === 'matchmake-leave') {
		await store.setJSON('mm:queue', ((await store.get('mm:queue')) || []).filter(e => e.name !== username));
		return json({ ok: true });
	}
	if (action === 'matchmake-poll') {
		const now = Date.now();
		const sizeOf = e => Math.max(2, Math.min(8, e.size || 2));
		// already seated on a previous poll (the minter set this for us)?
		const matched = await store.get('mm:matched:' + username);
		if (matched && now - matched.ts < 60_000) { await store.setJSON('mm:matched:' + username, null); return json({ status: 'matched', matchId: matched.matchId, role: matched.role, seat: matched.seat ?? 1, type: 'card' }); }
		let q = ((await store.get('mm:queue')) || []).filter(e => now - (e.poll || e.ts) < MM_STALE_MS);
		const me = q.find(e => e.name === username);
		if (!me) return json({ status: 'idle' }); // not queued (dropped / never joined)
		me.poll = now;
		const size = sizeOf(me);
		// everyone waiting for the SAME table size, oldest first; the oldest is the
		// sole "minter" (deterministic → no double-mint race). It seats itself at 0
		// (host) and fills the rest with the other waiters, backfilling AI on timeout.
		const cohort = q.filter(e => sizeOf(e) === size).sort((a, b) => (a.ts - b.ts) || (a.name < b.name ? -1 : 1));
		const iAmMinter = cohort[0] && cohort[0].name === username;
		const waited = now - me.ts;
		const full = cohort.length >= size;                 // a full human table is ready
		const backfill = waited > MM_AI_TIMEOUT_MS;          // waited long enough → AI fills empties
		if (iAmMinter && (full || backfill)) {
			const humans = cohort.slice(0, size); // host = humans[0] = me
			const matchId = randCode() + randCode();
			const seats = [];
			for (let s = 0; s < size; s++) {
				const h = humans[s];
				if (h) seats.push({ seat: s, name: h.name, ai: false, deck: h.party.deck, classId: h.party.classId, commander: h.party.commander || null, companion: h.party.companion || null });
				else { const ai = await pickAiDeck(store, me.party); seats.push({ seat: s, name: null, ai: true, aiName: botName(ai), deck: ai.deck, classId: ai.classId, commander: ai.commander || null, companion: ai.companion || null }); }
			}
			const humanNames = seats.filter(x => !x.ai).map(x => x.name);
			const cm = {
				id: matchId, type: 'card', size, seats, host: seats[0].name, humans: humanNames,
				// size-2 compat aliases so the rematch handshake keeps working unchanged
				// (humans fill seats 0..h-1 contiguously, so humanNames[1] is the seat-1 human)
				guest: humanNames[1] || null,
				hostDeck: seats[0].deck, hostClass: seats[0].classId, hostCommander: seats[0].commander, hostCompanion: seats[0].companion,
				guestDeck: seats[1] ? seats[1].deck : null, guestClass: seats[1] ? seats[1].classId : null, guestCommander: seats[1] ? seats[1].commander : null, guestCompanion: seats[1] ? seats[1].companion : null,
				over: false, winner: null, createdAt: now, lastActive: now,
			};
			await store.setJSON('cardmatch:' + matchId, cm);
			for (const x of seats) {
				if (x.ai) continue;
				await store.setJSON('curmatch:' + x.name, { id: matchId, type: 'card', ts: now });
				if (x.name !== username) await store.setJSON('mm:matched:' + x.name, { matchId, role: 'guest', seat: x.seat, ts: now });
			}
			const seated = new Set(humanNames);
			await store.setJSON('mm:queue', q.filter(e => !seated.has(e.name)));
			return json({ status: 'matched', matchId, role: 'host', seat: 0, type: 'card' });
		}
		await store.setJSON('mm:queue', q);
		return json({ status: 'searching', waited, queueSize: cohort.length, size });
	}
	if (action === 'ai-match') {
		const m = await store.get('aimatch:' + String(body.id || ''));
		if (!m || m.human !== username) return json({ error: 'no such match' }, 404);
		return json({ match: m });
	}

	// lightweight timer read (no full collection) for the inbox to poll
	if (action === 'pack-timer') {
		const now = Date.now();
		if (accruePacks(user, now)) await store.setJSON(username, user);
		const week = Math.floor(now / (7 * 86400000));
		return json({ packInbox: user.packInbox || 0, packCap: PACK_INBOX_CAP, packTimerMs: PACK_TIMER_MS, nextPackMs: packEtaMs(user, now), packs: user.packs || 0,
			featuredClaimed: !!(user.featuredClaims && user.featuredClaims[week]) }); // Card of the Week — collected this week? (drives the bell nudge)
	}

	// collect the free packs that have piled up in the 12-hour special inbox
	if (action === 'claim-packs') {
		const now = Date.now();
		accruePacks(user, now);
		const n = user.packInbox || 0;
		if (n <= 0) return json({ error: 'no packs waiting yet', state: publicState(user, username) });
		const full = n >= PACK_INBOX_CAP;
		user.packs = (user.packs || 0) + n;
		user.packInbox = 0;
		if (full) user.packTimerBase = now; // it was paused at the cap — resume from now
		await store.setJSON(username, user);
		return json({ claimed: n, state: publicState(user, username) });
	}

	if (action === 'gold-buy-pack') {
		// one pack for GOLD_PACK_PRICE gold: the pack joins the ones waiting (open-pack opens it)
		if ((user.gold || 0) < GOLD_PACK_PRICE) return json({ error: `not enough gold — a pack costs ${GOLD_PACK_PRICE.toLocaleString('en-US')}`, state: publicState(user, username) }, 409);
		user.gold -= GOLD_PACK_PRICE; user.packs += 1;
		user.stats.packsBought = (user.stats.packsBought || 0) + 1;
		await store.setJSON(username, user);
		return json({ ok: true, price: GOLD_PACK_PRICE, state: publicState(user, username) });
	}

	if (action === 'open-pack') {
		if (user.packs <= 0) return json({ error: 'no unopened packs — finish a dungeon run to earn one' }, 409);
		user.packs -= 1;
		user.stats.packsOpened += 1;
		const cards = rollPack();
		const refunded = addCopies(user, cards);   // duplicates are KEPT, not discarded
		await store.setJSON(username, user);
		return json({ cards, refunded, state: publicState(user, username) });
	}

	// Card of the Week: one free copy per UTC-week. The card is derived SERVER-side
	// from the deployed featured.json (so a tampered client can't swap it for a
	// chosen card), and the per-week key makes the Collect button a genuine
	// once-per-week claim rather than client-trust.
	if (action === 'claim-featured') {
		const week = Math.floor(Date.now() / (7 * 86400000));
		const claims = user.featuredClaims || {};
		if (claims[week]) return json({ error: 'already collected this week', already: true, cardId: claims[week], state: publicState(user, username) });
		let pool = null;
		try {
			const origin = new URL(req.url).origin;
			const r = await fetch(origin + '/battlecards/featured.json', { cf: { cacheTtl: 300 } });
			if (r.ok) pool = (await r.json()).cards;
		} catch {}
		if (!Array.isArray(pool) || !pool.length) return json({ error: "couldn't load this week's card — try again shortly" }, 503);
		const card = pool[week % pool.length];
		if (!card || !card.id) return json({ error: 'no featured card available' }, 503);
		addCopies(user, [card.id]);
		claims[week] = card.id;
		for (const k of Object.keys(claims)) if (+k < week - 26) delete claims[k]; // prune old weeks
		user.featuredClaims = claims;
		await store.setJSON(username, user);
		return json({ ok: true, cardId: card.id, name: card.name, state: publicState(user, username) });
	}

	if (action === 'run-reward') {
		// a WON run (or live duel) pays one pack; a loss/concede records stats but
		// pays nothing — the old win-or-lose payout made start->concede the best
		// pack income in the game (~1 pack/minute vs the 12h drip)
		if (Date.now() - (user.stats.lastReward || 0) < REWARD_COOLDOWN_MS) {
			return json({ error: 'too soon — the last run just paid out', state: publicState(user, username) }, 429);
		}
		const won = body.result === 'win';
		if (won) user.packs += 1;
		const clearGold = won ? addGold(user, GOLD_CLEAR[String(body.mode || '').replace(/[^a-z]/g, '').slice(0, 12)] || 0) : 0;   // (a cleared run's gold, by its mode)
		// per-mode counters (for achievements); 'pvp' = live duels, which don't
		// count toward the run totals the profile's run achievements read
		const mode = String(body.mode || '').replace(/[^a-z]/g, '').slice(0, 12);
		if (mode !== 'pvp') {
			user.stats.runs += 1;
			if (won) user.stats.wins += 1;
		}
		if (['dungeon', 'heist', 'tombs', 'duels', 'arena', 'lorequest', 'middleearth', 'swordcoast', 'finalfantasy', 'multiverse', 'pvp'].includes(mode)) {
			user.stats.modes = user.stats.modes || {};
			const ms = user.stats.modes[mode] = user.stats.modes[mode] || { runs: 0, wins: 0 };
			ms.runs += 1;
			if (won) ms.wins += 1;
			// per-character run record — drives the character-unlock feats
			// ("win 2 runs in a row as X"). streak = consecutive WINS with that
			// character; best = the high-water mark the unlock checks read.
			const ch = [...String(body.character || '')].filter(c => c.charCodeAt(0) >= 32).join('').slice(0, 40).trim();
			if (ch && mode !== 'pvp') {
				user.stats.chars = user.stats.chars || {};
				const key = mode + '|' + ch;
				const cs = user.stats.chars[key] = user.stats.chars[key] || { runs: 0, wins: 0, streak: 0, best: 0 };
				cs.runs += 1;
				if (won) { cs.wins += 1; cs.streak += 1; cs.best = Math.max(cs.best, cs.streak); }
				else cs.streak = 0;
			}
		}
		user.stats.lastReward = Date.now();
		await store.setJSON(username, user);
		return json({ won, gold: clearGold, state: publicState(user, username) });
	}

	if (action === 'gold-earn') {
		// kind 'fight': a finished fight { result: 'win' | 'draw' | 'loss' }; 'arena': an Arena run that ended on its
		// third loss { wins } (a flawless one is a clear: run-reward pays it), once a minute; 'import': the gold this
		// browser had counted before gold was the account's { amount }, once per account, ever.
		const kind = String(body.kind || '');
		let got = 0;
		if (kind === 'fight') {
			const amt = GOLD_FIGHT[String(body.result || '')];
			if (!amt) return json({ error: 'bad result' }, 400);
			got = addGold(user, amt);
		} else if (kind === 'arena') {
			if (Date.now() - (user.stats.lastArenaGold || 0) < REWARD_COOLDOWN_MS) return json({ error: 'too soon — the last Arena run just paid out', state: publicState(user, username) }, 429);
			got = addGold(user, 100 + Math.max(0, Math.min(11, parseInt(body.wins, 10) || 0)) * 120);
			user.stats.lastArenaGold = Date.now();
		} else if (kind === 'import') {
			if (user.goldImported) return json({ ok: true, gold: 0, state: publicState(user, username) });
			got = addGold(user, Math.max(0, Math.min(GOLD_IMPORT_CAP, parseInt(body.amount, 10) || 0)));
			user.goldImported = true;
		} else return json({ error: 'bad kind' }, 400);
		await store.setJSON(username, user);
		return json({ ok: true, gold: got, state: publicState(user, username) });
	}

	if (action === 'run-walkaway') {
		// a Lorequest-family run CONCEDED or ABANDONED ends that character's win streak
		// (streak = consecutive WON runs). Records nothing else: no run count (a conceded
		// run doesn't advance the core unlocks), no pack, no cooldown stamp. Before this a
		// concede left the streak live, so the hero stayed pinned into every offer.
		const mode = String(body.mode || '').replace(/[^a-z]/g, '').slice(0, 12);
		if (!['lorequest', 'middleearth', 'swordcoast', 'finalfantasy', 'multiverse'].includes(mode)) return json({ error: 'bad mode' }, 400);
		const ch = [...String(body.character || '')].filter(c => c.charCodeAt(0) >= 32).join('').slice(0, 40).trim();
		const cs = ch && user.stats?.chars?.[mode + '|' + ch];
		if (cs && cs.streak) { cs.streak = 0; await store.setJSON(username, user); }
		return json({ ok: true, state: publicState(user, username) });
	}

	if (action === 'save-deck') {
		const classId = String(body.classId || '');
		const cards = body.deck || body.cards;
		const name = (String(body.name || '').trim() || classId || 'Deck').slice(0, 40);
		const commander = body.commander ? String(body.commander) : null;
		const companion = body.companion ? String(body.companion) : null;
		const err = deckError(classId, cards, effectiveCollection(user)) || loadoutError(classId, commander, companion);
		if (err) return json({ error: err }, 400);
		if (!Array.isArray(user.decks)) user.decks = [];
		const id = String(body.id || '');
		const slot = id && user.decks.find(d => d.id === id);
		if (slot) {
			slot.name = name; slot.classId = classId; slot.cards = cards.map(String); slot.commander = commander; slot.companion = companion;
		} else {
			if (user.decks.length >= MAX_DECK_SLOTS) return json({ error: `all ${MAX_DECK_SLOTS} deck slots are full — delete one first` }, 400);
			user.decks.push({ id: newDeckId(), name, classId, cards: cards.map(String), commander, companion });
		}
		await store.setJSON(username, user);
		return json({ state: publicState(user, username) });
	}

	if (action === 'delete-deck') {
		const id = String(body.id || '');
		if (Array.isArray(user.decks)) user.decks = user.decks.filter(d => d.id !== id);
		await store.setJSON(username, user);
		return json({ state: publicState(user, username) });
	}

	// the Pokemon overworld pushes a small progression summary here so the profile
	// achievements page (which reads the account state) can surface gym/champion/
	// Frontier/legendary milestones. Validated + clamped; stored on user.stats.overworld.
	if (action === 'overworld-sync') {
		const ow = body.ow && typeof body.ow === 'object' ? body.ow : {};
		const numMap = (o, max) => { const r = {}; if (o && typeof o === 'object') for (const k of Object.keys(o).slice(0, 8)) r[String(k).slice(0, 16)] = Math.max(0, Math.min(max, o[k] | 0)); return r; };
		const boolMap = (o) => { const r = {}; if (o && typeof o === 'object') for (const k of Object.keys(o).slice(0, 8)) r[String(k).slice(0, 16)] = !!o[k]; return r; };
		const strMap = (o) => { const r = {}; if (o && typeof o === 'object') for (const k of Object.keys(o).slice(0, 8)) r[String(k).slice(0, 16)] = String(o[k]).slice(0, 8); return r; };
		const strArr = (a, n, len) => Array.isArray(a) ? a.slice(0, n).map(s => String(s).slice(0, len)) : [];
		if (!user.stats || typeof user.stats !== 'object') user.stats = {};
		user.stats.overworld = {
			badges: numMap(ow.badges, 8),
			champ: boolMap(ow.champ),
			symbols: strMap(ow.symbols),
			legends: strArr(ow.legends, 40, 20),
			villains: strArr(ow.villains, 20, 32),
			beatRed: !!ow.beatRed,
			awakening: !!ow.awakening,
			grandChampion: !!ow.grandChampion,
			dexCaught: Math.max(0, Math.min(3000, ow.dexCaught | 0)),
			bp: Math.max(0, Math.min(999999, ow.bp | 0)),
			bestStreak: Math.max(0, Math.min(9999, ow.bestStreak | 0)),
		};
		await store.setJSON(username, user);
		return json({ ok: true });
	}

	// ---- authoritative run state: the server owns the run so it's consistent across devices ----
	if (action === 'run-save') {
		const key = String(body.key || '');
		if (!RUN_KEYS.has(key)) return json({ error: 'bad run key' }, 400);
		let run = body.run;
		// the unload hand-off sends the run gzip-packed ('G1.' base64url, like replay tapes):
		// a keepalive request body is capped at ~64KB and a mid-fight run is ~150KB of JSON
		if (run == null && typeof body.packed === 'string') {
			if (body.packed.length > RUN_PACKED_MAX) return json({ error: 'run too large' }, 413);
			const text = await unpackCapped(body.packed, RUN_MAX_BYTES);
			if (text == null) return json({ error: 'bad run' }, 400);
			try { run = JSON.parse(text); } catch { return json({ error: 'bad run' }, 400); }
		}
		if (!run || typeof run !== 'object' || Array.isArray(run)) return json({ error: 'bad run' }, 400);
		if (JSON.stringify(run).length > RUN_MAX_BYTES) return json({ error: 'run too large' }, 413);
		const entry = JSON.stringify({ run, updated_at: Date.now() });
		const runId = run.runId ? String(run.runId) : null;   // legacy runs (no id) write unguarded, as before
		const written = await store.setRunEntry('run:' + username, key, entry, runId, Number(run.rev) || 0, Number(run.updatedAt) || 0);
		if (written) return json({ ok: true });
		// Refused: say WHY, so the client can act instead of playing on unsaved. `ended`:
		// this run is over (its slot holds the run-clear marker) — a local copy is a zombie
		// whose removal the browser lost. Otherwise the server holds a newer revision
		// (`rev`), i.e. another tab or device moved the run on. (Read only on refusal.)
		const cur = ((await store.get('run:' + username)) || {})[key] || null;
		const otherRun = !!(cur && cur.run && cur.run.runId && runId && String(cur.run.runId) !== runId);   // a newer, different run holds the slot
		return json({ ok: false, stale: true, ended: !!(cur && cur.ended && runId && String(cur.ended) === runId), otherRun, rev: cur && cur.run ? (Number(cur.run.rev) || 0) : null });
	}
	if (action === 'run-load') {
		return json({ runs: (await store.get('run:' + username)) || {} });
	}
	if (action === 'run-clear') {
		const key = String(body.key || '');
		const runId = body.runId ? String(body.runId) : '';
		if (key && runId) {
			if (!RUN_KEYS.has(key)) return json({ error: 'bad run key' }, 400);
			await store.endRunEntry('run:' + username, key, runId);
			return json({ ok: true });
		}
		const doc = (await store.get('run:' + username)) || {};
		if (key) delete doc[key]; else for (const k of Object.keys(doc)) delete doc[k];
		await store.setJSON('run:' + username, doc);
		return json({ ok: true });
	}
	// ---- authoritative overworld state: the whole overworld save, keyed strings ----
	if (action === 'ow-save') {
		const ow = body.ow;
		if (!ow || typeof ow !== 'object' || Array.isArray(ow)) return json({ error: 'bad ow' }, 400);
		if (JSON.stringify(ow).length > OW_MAX_BYTES) return json({ error: 'ow too large' }, 413);
		// REVISION GUARD: a client that has been offline, or is simply older, must
		// not be able to write its stale game over a newer one. The revision lives
		// inside the blob (magepunk_ow_rev) so it travels with the save; absent
		// reads as 0, which is what every pre-revision save looks like, so this is
		// a no-op for them. `force` is the explicit user-initiated replace — a file
		// import or a backup restore, which are meant to outrank what is stored.
		{
			const revOf = b => Math.max(0, parseInt(b && b['magepunk_ow_rev'], 10) || 0);
			// does this blob hold an actual game? Absence-detection only — never used
			// to rank two real saves. See owGameWeight in overworld/main.js.
			const weigh = b => {
				let w = 0;
				const arr = k => { try { const v = JSON.parse((b && b[k]) || 'null'); return Array.isArray(v) ? v.length : 0; } catch (e) { return 0; } };
				if (arr('magepunk_party_v1') > 0) w++;
				if (arr('magepunk_box_v1') > 0) w++;
				if (b && b['magepunk_region']) w++;
				try { const x = JSON.parse((b && b['magepunk_badges_v1']) || 'null'); if (x && Object.keys(x).length) w++; } catch (e) {}
				return w;
			};
			const cur = await store.get('ow:' + username);
			const storedRev = cur && cur.ow ? revOf(cur.ow) : 0;
			const incomingRev = revOf(ow);
			if (!body.force && cur && cur.ow && incomingRev < storedRev) {
				return json({ error: 'stale revision', conflict: true, rev: storedRev }, 409);
			}
			// BACKSTOP: a write carrying no game may never replace one that does,
			// whatever revision it claims. A buggy or half-initialised client blanking
			// a real save is the one failure this store must not be able to commit.
			// `force` still allows the deliberate wipe (owreset) and restore paths.
			if (!body.force && cur && cur.ow && weigh(cur.ow) > 0 && weigh(ow) === 0) {
				return json({ error: 'refusing to overwrite a populated save with an empty one', conflict: true, rev: storedRev }, 409);
			}
		}
		// The daily safety net: the FIRST save of each UTC day stashes the blob the
		// day started with (the PREVIOUS stored value, not the incoming one), so
		// "yesterday's game" is always recoverable. Only date-shaped keys are
		// pruned — the UNDO slot written by ow-restore is never aged out. A backup
		// failure must never block the save itself.
		try {
			// This block used to run its reads on EVERY save. The backup itself is
			// once-a-day, so gate the whole thing on the stored record already being
			// from an earlier UTC day — the common case (a save later the same day)
			// now costs one read instead of three plus a list.
			const prev = await store.get('ow:' + username);
			const today = new Date().toISOString().slice(0, 10);
			const prevDay = prev && prev.updated_at ? new Date(prev.updated_at).toISOString().slice(0, 10) : null;
			if (prev && prev.ow && Object.keys(prev.ow).length && prevDay !== today) {
				const day = prevDay || today;
				const hk = 'owh:' + username + ':' + day;
				if (!(await store.get(hk))) {
					await store.setJSON(hk, { ow: prev.ow, updated_at: prev.updated_at || Date.now() });
					const dailies = (await store.list('owh:' + username + ':')).filter(r => /\d{4}-\d{2}-\d{2}$/.test(r.key));
					if (dailies.length > OW_HISTORY_KEEP) {
						await store.deleteKeys(dailies.slice(0, dailies.length - OW_HISTORY_KEEP).map(r => r.key));
					}
				}
			}
		} catch (e) {}
		// A FORCED write (a file import, a reset) replaces whatever is stored
		// regardless of revision, so the stored game goes into the UNDO slot first,
		// the same net ow-restore uses: OPTIONS > SERVER BACKUPS > UNDO brings it
		// back. If that stash cannot be written, the replace does not happen.
		if (body.force) {
			try {
				const cur = await store.get('ow:' + username);
				if (cur && cur.ow && Object.keys(cur.ow).length) await store.setJSON('owh:' + username + ':undo', cur);
			} catch (e) {
				return json({ error: 'could not back up the stored save before replacing it; nothing changed' }, 503);
			}
		}
		// the write re-checks the revision atomically (the guard above read it
		// earlier, and another in-flight save may have landed since); a forced
		// write is the deliberate replace and skips it. `rev` echoes what is now
		// stored, so the client acks exactly the revision the server holds.
		const incomingRev = Math.max(0, parseInt(ow['magepunk_ow_rev'], 10) || 0);
		if (body.force) await store.setJSON('ow:' + username, { ow, updated_at: Date.now() });
		else if (!(await store.setOwIfNotNewer('ow:' + username, { ow, updated_at: Date.now() }, incomingRev))) {
			const now = await store.get('ow:' + username);
			const storedRev = Math.max(0, parseInt(now && now.ow && now.ow['magepunk_ow_rev'], 10) || 0);
			return json({ error: 'stale revision', conflict: true, rev: storedRev }, 409);
		}
		return json({ ok: true, rev: incomingRev });
	}
	// MicaSurvivor (owner 2026-11-02, one unlock list): the species YOUR overworld game has caught (its Pokédex's caught list,
	// magepunk_dex_v1 inside the ow blob) — read only, only your own row; MicaSurvivor maps the ids to dex numbers itself
	if (action === 'micasurvivor-ow-caught') {
		const ow = await store.get('ow:' + username);
		let d = ow && ow['magepunk_dex_v1'];
		if (typeof d === 'string') { try { d = JSON.parse(d); } catch { d = null; } }
		const caught = d && Array.isArray(d.caught) ? d.caught.filter(x => typeof x === 'string' && x.length <= 40).slice(0, 4000) : [];
		return json({ caught });
	}
	if (action === 'ow-load') {
		return json({ ow: (await store.get('ow:' + username)) || null });
	}
	// the automatic backups, newest first (the UNDO slot leads when present)
	if (action === 'ow-history') {
		const prefix = 'owh:' + username + ':';
		const rows = await store.list(prefix);
		const backups = rows.map(r => ({
			slot: r.key.slice(prefix.length),
			updated_at: r.value?.updated_at || 0,
			bytes: JSON.stringify(r.value?.ow || {}).length,
		})).reverse(); // keys ascend by date with 'undo' last → reversed, undo then newest→oldest
		return json({ backups });
	}
	// restore one backup into the live slot. The game being replaced goes into
	// the UNDO slot first, so a restore is always itself reversible.
	if (action === 'ow-restore') {
		const slot = String(body.slot || '');
		if (!/^(\d{4}-\d{2}-\d{2}|undo)$/.test(slot)) return json({ error: 'bad slot' }, 400);
		const snap = await store.get('owh:' + username + ':' + slot);
		if (!snap || !snap.ow) return json({ error: 'no such backup' }, 404);
		const cur = await store.get('ow:' + username);
		if (cur && cur.ow) await store.setJSON('owh:' + username + ':undo', cur);
		await store.setJSON('ow:' + username, { ow: snap.ow, updated_at: Date.now() });
		return json({ ok: true, ow: snap.ow });
	}

	return json({ error: 'unknown action' }, 400);
}
