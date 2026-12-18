// replayrec.js — record a tape of game-state snapshots during a match so recent
// games can be rewatched (replay.html).
//
// We store the ACTUAL states that happened — one frame per changed state,
// deduped by digest — NOT a seed + action log. That means replays are faithful
// for EVERY mode (solo / dungeon / heist / tombs / duels / arena / multiplayer)
// with zero dependence on RNG determinism (most modes seed with Math.random and
// couldn't be re-simulated). Playback just deserializes each frame back into a
// live state and hands it to game.js's existing renderer.
//
// Tapes are gzipped (snapshots are highly repetitive across frames) and kept in
// a small localStorage ring buffer, quota-guarded via safestore.
import * as E from './engine/index.js';
import * as MPX from './mpmode.js';
import { safeLoad, safeSave } from './safestore.js';
import { packString, unpackString } from './codec.js';

const KEY = 'magepunk_replays_v1';
const MAX_REPLAYS = 10;   // ring buffer of recent games
const MAX_FRAMES = 600;   // per-game safety cap (a long game is ~100-150 frames)

// ---- slim tapes (v2) ----
// A raw frame stores every card as a FULL instance (~100 fields), though almost
// all of them equal the card's printed/instantiate defaults — a finished game
// measured 38.6MB of JSON (~2.4MB packed), 3× the server's share cap, so every
// "Copy replay link" fell back to a gigantic paste-able code. v2 tapes keep only
// each card's {id, uid} plus the fields that DIFFER from a fresh instance of its
// def; inflate() rebuilds the full instance at load. Needs the card db — game.js
// hands it over at boot; without it tapes simply stay v1.
let cardsDb = null;
export function setCards(byId) { cardsDb = byId; try { trimReplays(); } catch { /* best effort */ } }   // (boot: tapes kept before the budget existed are cut back to it)

const CARD_ZONES = ['hand', 'board', 'graveyard', 'secrets', 'traps', 'enchantments', 'artifacts',
	'planeswalkers', 'heroPowers', 'emblems', 'lands', 'quests', 'command', 'sprocket'];
const _baselines = new Map();
function baselineFor(def) {
	let b = _baselines.get(def.id);
	if (!b) { b = E.instantiate(def, 0); _baselines.set(def.id, b); }
	return b;
}
const isCardish = c => c && typeof c === 'object' && typeof c.id === 'string' && c.uid != null;
function slimCard(c) {
	const def = cardsDb[c.id];
	if (!def) return c; // unknown def (mode-generated?) — keep it whole
	const b = baselineFor(def);
	const out = { _s: 1, id: c.id, uid: c.uid };
	for (const k of Object.keys(c)) {
		if (k === 'id' || k === 'uid' || k === '_s') continue;
		const v = c[k];
		const vs = v === undefined ? undefined : JSON.stringify(v);
		const bs = b[k] === undefined ? undefined : JSON.stringify(b[k]);
		if (vs === bs) continue;
		out[k] = v === undefined ? null : v; // explicit-undefined packs as null (closest survivable value)
	}
	return out;
}
function inflateCard(c) {
	if (!c || !c._s) return c;
	const def = cardsDb && cardsDb[c.id];
	if (!def) return c;
	const full = JSON.parse(JSON.stringify(baselineFor(def)));
	for (const k of Object.keys(c)) if (k !== '_s') full[k] = c[k];
	return full;
}
function eachCardSlot(snap, fn) {
	for (const p of snap.players || []) {
		for (const z of CARD_ZONES) if (Array.isArray(p[z])) p[z] = p[z].map(c => (isCardish(c) ? fn(c) : c));
		if (isCardish(p.weapon)) p.weapon = fn(p.weapon);
		if (isCardish(p.companion)) p.companion = fn(p.companion);
	}
}
function slimTape(t) {
	if (!cardsDb || !t || !Array.isArray(t.frames)) return t;
	for (const f of t.frames) if (f && f.snap) eachCardSlot(f.snap, slimCard);
	t.v = 2;
	return t;
}
export function inflateTape(t) {
	if (!t || t.v !== 2 || !cardsDb) return t;
	for (const f of t.frames || []) if (f && f.snap) eachCardSlot(f.snap, inflateCard);
	t.v = 1; // fully hydrated — the renderer sees a classic tape
	return t;
}

let tape = null, lastDigest = null;
// Play-by-mail matches are played over many page visits, and each visit only sees its
// own turn. The frames of the turn are sent to the server as one SEGMENT when the turn
// is handed over: segFrom is where the unsent frames start, and lastTail holds the
// unsent frames of a tape finish() just closed (the game-over frame lands there before
// the final turn is sent).
let segFrom = 0, lastTail = null;

// toSnapshot returns LIVE references (it clones only on JSON.stringify), so we
// must deep-copy each frame the instant we capture it — the state keeps mutating.
const freeze = obj => JSON.parse(JSON.stringify(obj));

export function startRecording(meta) { tape = { v: 1, meta: { ...(meta || {}) }, frames: [] }; lastDigest = null; segFrom = 0; lastTail = null; }
export function isRecording() { return !!tape; }
export function cancel() { tape = null; lastDigest = null; segFrom = 0; lastTail = null; }

// The frames recorded since the last committed segment (copies: packing slims them).
export function peekSegment() {
	if (tape) return freeze(tape.frames.slice(segFrom));
	return lastTail ? freeze(lastTail) : [];
}
// The segment was stored: the next one starts after it.
export function commitSegment(n) {
	if (tape) segFrom = Math.min(tape.frames.length, segFrom + (n | 0));
	else lastTail = null;
}
// One segment as a packed tape ({v, meta, frames}), slim when the card db is loaded.
export async function packSegment(frames, meta) {
	if (!Array.isArray(frames) || !frames.length) return null;
	try { return await packString(JSON.stringify(slimTape({ v: 1, meta: { ...(meta || {}) }, frames }))); } catch { return null; }
}
// A whole play-by-mail match as ONE tape: every turn's segment, in order, from the
// server (public once the match is over). The first frame of each turn says whose turn
// it was, so the scrubber shows where each visit starts. null when there is nothing.
export async function fetchMailReplay(matchId) {
	let idx = null;
	try { idx = await MPX.call('amreplay-get', { id: matchId }); } catch { idx = null; }
	if (!idx || !Array.isArray(idx.segs) || !idx.segs.length) return null;
	const frames = [];
	let turns = 0;
	for (const s of idx.segs) {
		let t = null;
		try {
			const r = await MPX.call('amreplay-get', { id: matchId, k: s.k });
			const json = r && r.code ? await unpackString(r.code) : null;
			t = json ? inflateTape(JSON.parse(json)) : null;
		} catch { t = null; }
		if (!t || !Array.isArray(t.frames) || !t.frames.length) continue; // a lost turn: the rest still plays
		turns++;
		t.frames.forEach((f, i) => {
			f.seg = turns;
			if (i === 0) f.cap = `✉ Turn ${s.turn || turns} · ${s.by || '?'}` + (f.cap ? ' — ' + f.cap : '');
			frames.push(f);
		});
	}
	if (!frames.length) return null;
	const players = Array.isArray(idx.players) ? idx.players : [];
	const winner = idx.winner == null ? null : players.indexOf(idx.winner);
	return { v: 1, meta: { mode: 'async', players: players.length || 2, names: players, winner: winner < 0 ? null : winner, turns, frames: frames.length }, frames };
}

// Capture the current state as a frame, if it changed since the last one.
// `caption` is a short human line for the scrubber (e.g. "Turn 4 — Player").
export function capture(state, caption, fx) {
	if (!tape || !state || !Array.isArray(state.players) || tape.frames.length >= MAX_FRAMES) return;
	let dg = null; try { dg = E.stateDigest(state); } catch { /* unrenderable — skip digest */ }
	if (dg && dg === lastDigest) return; // nothing changed since last frame
	lastDigest = dg;
	try {
		const f = { snap: freeze(E.toSnapshot(state)), cap: caption || '', turn: state.turnNumber | 0, cur: state.current | 0 };
		if (Array.isArray(fx) && fx.length) f.fx = freeze(fx); // the attacks this frame resolves — playback telegraphs them
		tape.frames.push(f);
	} catch { /* skip a bad frame */ }
}

// Finalize + persist the tape. `extra` merges into meta (winner, result, etc.).
// Returns the new replay id, or null if the game was too short to keep.
export async function finish(extra) {
	const t = tape; tape = null; lastDigest = null;
	lastTail = t && t.frames.length > segFrom ? freeze(t.frames.slice(segFrom)) : null; segFrom = 0;
	if (!t || t.frames.length < 2) return null;
	Object.assign(t.meta, extra || {});
	t.meta.frames = t.frames.length;
	t.meta.when = Date.now();
	return save(t);
}

function loadIndex() { const a = safeLoad(KEY, null); return Array.isArray(a) ? a : []; }

// The tapes share ONE localStorage with every game on the site (about 5 million characters in all: the overworld's
// save, each game's run, collections, settings). Ten tapes of a long game are more than that on their own, and the
// ring buffer used to grow until a write was refused: so the store sat full, and the NEXT thing anyone saved (a run's
// snapshot, another game's save) failed first (err rollup 2026-11-17: QuotaExceededError on magepunk_lorequest_v1 and
// on the tapes themselves, 42 times in a day from one browser). The tapes are the expendable part, so they keep to a
// budget of their own: the newest games that fit in it, and always the latest one unless it alone is twice the budget.
export const REPLAY_BUDGET = 1_200_000;   // characters of packed tape, about a quarter of the store
const sizeOf = list => list.reduce((n, r) => n + (r && typeof r.code === 'string' ? r.code.length : 0) + 300, 0);
function fit(list) {
	while (list.length > MAX_REPLAYS) list.pop();
	while (list.length > 1 && sizeOf(list) > REPLAY_BUDGET) list.pop();
	if (list.length === 1 && sizeOf(list) > REPLAY_BUDGET * 2) list.pop();
	return list;
}
/** Keep the list: inside the budget, and (should the store refuse even that) fewer still. */
function store(list) { fit(list); while (list.length && !safeSave(KEY, list)) list.pop(); }
/** Cut the kept tapes back to the budget -> how many were dropped. */
export function trimReplays() { const list = loadIndex(), n = list.length; fit(list); if (list.length !== n) safeSave(KEY, list); return n - list.length; }
/** Characters the kept tapes take (for the replay list to say, and for tests). */
export const replaysSize = () => sizeOf(loadIndex());

async function save(t) {
	let code;
	try { code = await packString(JSON.stringify(slimTape(t))); } catch { return null; }
	const id = 'r_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
	const list = loadIndex();
	list.unshift({ id, meta: t.meta, code });   // plaintext meta for fast listing; code is the packed tape
	store(list);   // (inside the tapes' own budget; and quota-safe: a refused write drops the oldest and tries again)
	return list.some(r => r.id === id) ? id : null;
}

// Lightweight index for the list UI (no tape decode).
export function listReplays() { return loadIndex().map(({ id, meta }) => ({ id, meta })); }
export function deleteReplay(id) { safeSave(KEY, loadIndex().filter(r => r.id !== id)); }
export function clearReplays() { safeSave(KEY, []); }

// Decode a full tape ({ v, meta, frames:[{snap,cap,turn,cur}] }) for playback.
export async function getReplay(id) {
	const rec = loadIndex().find(r => r.id === id);
	if (!rec) return null;
	const json = await unpackString(rec.code);
	try { return json ? inflateTape(JSON.parse(json)) : null; } catch { return null; }
}

// ---- sharing: the packed tape string is the portable "replay code" ----
// exportCode returns the stored packed string; importCode validates a pasted
// code and saves it locally under a fresh id (a copy), returning that id or null.
export function exportCode(id) { const rec = loadIndex().find(r => r.id === id); return rec ? rec.code : null; }
export async function importCode(code) {
	const json = await unpackString((code || '').trim());
	let tape = null; try { tape = json ? JSON.parse(json) : null; } catch { tape = null; }
	if (!tape || !Array.isArray(tape.frames) || !tape.frames.length) return null;
	tape.meta = { ...(tape.meta || {}), imported: true };
	return save(tape); // re-packs under a new id
}

// ---- server-backed share links (the packed tape is too big for a URL) ----
// uploadReplay pushes a local tape to the backend (login required — a logged-out
// caller gets null so the UI falls back to copying the code) and returns a short
// share id for the ?rshare= link. fetchSharedReplay pulls one back (public).
// Re-pack an already-saved record as a slim (v2) tape IN PLACE, returning its
// (possibly unchanged) code. Replays saved before slim tapes existed still
// carry their fat v1 code — without this, sharing one keeps blowing the upload
// size cap and falls back to the gigantic paste-able code (which, pasted into
// an address bar, reads as a Google search and dies with Google's 400 page).
export async function repackSlim(id) {
	const list = loadIndex();
	const rec = list.find(r => r.id === id);
	if (!rec) return null;
	if (!cardsDb) return rec.code;
	try {
		const json = await unpackString(rec.code);
		const tape = json ? JSON.parse(json) : null;
		if (!tape || tape.v === 2 || !Array.isArray(tape.frames)) return rec.code;
		const code = await packString(JSON.stringify(slimTape(tape)));
		if (code && code.length < rec.code.length) {
			rec.code = code;
			store(list); // same budget and quota-safe retry as save()
		}
		return rec.code;
	} catch { return rec.code; }
}

// A tape is uploaded ONCE: its short id is kept on its index entry (shareId), and any later ask for a link gets that id. A run
// uploads every fight as it ends (its playlist); "Copy replay link" on the same fight then uploaded it again, and when that
// second call failed the player got the raw replay code, never a /r/ link (instinctgauntlet, 2026-12-03: nine reports, fights
// of every length). A failed upload is tried once more before giving up.
const _uploading = new Map();   // (a tape being uploaded: its promise, so two asks at once share one upload)
export async function uploadReplay(id) {
	if (!MPX.mpMode()) return null; // not logged in → caller copies the code instead (no 401/logout)
	const known = (loadIndex().find(r => r.id === id) || {}).shareId;
	if (known) return known;
	if (_uploading.has(id)) return _uploading.get(id);
	const p = (async () => {
		for (let attempt = 0; attempt < 2; attempt++) {
			const sid = await uploadOnce(id);
			if (sid) { const list = loadIndex(), rec = list.find(r => r.id === id); if (rec) { rec.shareId = sid; store(list); } return sid; }
			if (attempt === 0) await new Promise(r => setTimeout(r, 1500));
		}
		return null;
	})();
	_uploading.set(id, p);
	try { return await p; } finally { _uploading.delete(id); }
}
async function uploadOnce(id) {
	const code = await repackSlim(id); // old fat tapes shrink before they hit the size cap
	if (!code) return null;
	// (the label names it in the account's replay library: the Watch page, the profile)
	const meta = (loadIndex().find(r => r.id === id) || {}).meta || {};
	const names = Array.isArray(meta.heroes) ? meta.heroes.map(h => h && h.name).filter(Boolean).join(' vs ') : '';
	const label = 'Battlecards · ' + (meta.mode || 'game') + (names ? ' · ' + names : '');
	try { const r = await MPX.call('replay-put', { code, game: 'battlecards', label: label.slice(0, 64) }); return (r && r.id) || null; } catch { return null; }
}
// ---- run "super replays" ----
// A cleared run is watched as ONE sitting: every fight's tape is uploaded as it
// finishes (the local ring buffer only holds 10, and a 12-win run is ~14 fights, so
// the early fights would otherwise be evicted before the run ends), and the run keeps
// just the short share ids. On the win those ids become a playlist with its own link.
export async function putRunPlaylist(ids, meta) {
	if (!MPX.mpMode() || !Array.isArray(ids) || !ids.length) return null;
	try { const r = await MPX.call('replay-playlist-put', { ids, meta: meta || {} }); return (r && r.id) || null; } catch { return null; }
}
// { ids, meta } for a playlist link, or null. Public — works logged out.
export async function fetchRunPlaylist(id) {
	try {
		const r = await MPX.call('replay-playlist-get', { id });
		return (r && Array.isArray(r.ids) && r.ids.length) ? { ids: r.ids, meta: r.meta || {} } : null;
	} catch { return null; }
}
export async function fetchSharedReplay(shareId) {
	try {
		const r = await MPX.call('replay-get', { id: shareId });
		if (!r || !r.code) return null;
		const json = await unpackString(r.code);
		return json ? inflateTape(JSON.parse(json)) : null;
	} catch { return null; }
}
