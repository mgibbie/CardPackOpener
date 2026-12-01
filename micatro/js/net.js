// net.js — Micatro's account + multiplayer glue: live broadcasting of a run to
// friends, spectating a friend's run, the chat overlay, and the high-score board.
// Everything goes through the site's single API (POST /api/mp, server/mp.mjs):
//
//   publish-micatro  {snapshot?, label, seq, over, won}  → the runner's live view
//   micatro-state    {username, seq}                     → a FRIEND reads it (cap 10)
//   run-score        {mode:'micatro', score, ante, seed, back, stake, won}
//                    {mode:'micatro_modded', ..., mods:[ids]}  (a modded run: its own board)
//   run-leaderboard  {mode:'micatro' | 'micatro_modded'}  → {top, you}
//
// Request budget (the site pays per request): with NOBODY watching, the publisher is a BEACON — one publish every
// ~10s (the view rides along only if it changed), which keeps the run on friends' live lists, leaves a recent board in
// the state row for a spectator who arrives, and brings back the watcher count. A spectator's first poll registers
// them, so the next beacon sees watchers >= 1: the publisher then pushes the view at once and every ~1.2s that it
// changes (a snapshot-less keep-alive every ~10s when it doesn't), and falls back to the beacon when they leave.
// A spectator bet's milestone (the game's progress or result) is reported at once, between beacons.
// The server treats a run as live for 45s and skips rewriting unchanged rows.
// Nothing here throws into the game: every network failure is swallowed/reported.
import * as MP from '/battlecards/mpmode.js';
import * as Chat from '/battlecards/chat.js';

const PUBLISH_MS = 1200;        // how often the publisher looks for a changed view (sent this fast only while watched)
const KEEPALIVE_MS = 10_000;    // an unchanged view is re-announced this often (server: live for 45s)
const BEACON_MS = 10_000;       // nobody watching: one publish this often, changed view or not
// spectator bets close on the game's early milestone (server/bets.mjs MARK) or 3 minutes after it started (WINDOW_MS):
// while that can still matter, a new `prog` is reported at once rather than on the next beacon (+ a margin for clocks)
const BET_PROG_MS = 3 * 60_000 + 30_000;
const SNAPSHOT_MAX = 200_000;   // the server's cap (MICATRO_SNAPSHOT_MAX)
const POLL_FAST_MS = 1000, POLL_SLOW_MS = 2500, POLL_IDLE_MS = 5000;

export const isLoggedIn = () => MP.hasToken();
export const requireLogin = () => MP.requireLogin();
export const myName = () => MP.cachedState()?.username || null;
export const watchUrl = (user) => '/micatro/?spectate=' + encodeURIComponent(String(user || ''));

// ---------------------------------------------------------------- publishing
// startPublisher(getSnapshot, getLabel) → { stop(), finish({won}) → Promise, onWatchers(cb) → unsubscribe }
//   getSnapshot(): a JSON-able view of the run (what a spectator renders)
//   getLabel():    a short progress string, e.g. "Ante 3 · Big Blind" (≤48 chars shown)
// onWatchers(cb) calls cb(count, names) whenever the server's watcher list changes.
// opts.pvp: a Multiplayer match's lobby id (the presence says "Micatro PvP", Watch works the same)
// opts.action: the publish action (default 'publish-micatro'; Scoundrel passes 'publish-scoundrel', Pair of Pears 'publish-pears')
// opts.bet: () => {run, prog, res?, pk?} | null — what spectator bets need (server/bets.mjs): this game instance's own id
//   (the same after a reload), how far it has got (the game's milestone counter: Micatro's ante, Scoundrel's dungeon, ...),
//   its result once it has one ('win' | 'lose'), and for a Pocket Enhanced online match its lobby id. Without it the
//   publisher's first seq names the run and betting closes only on the clock. The answer's `riding` (the stars friends
//   have on this game) shows the player's badge (site/bets.js).
export function startPublisher(getSnapshot, getLabel, opts = {}) {
	const cbs = new Set();
	let watchers = 0, watcherNames = [];
	const noop = { stop() {}, finish: async () => {}, onWatchers(cb) { cbs.add(cb); return () => cbs.delete(cb); }, get watchers() { return watchers; }, get watcherNames() { return watcherNames; } };
	if (!isLoggedIn()) return noop;

	let seq = Date.now();       // monotonic across reloads, so a reloaded run never reuses a spectator's seq
	const seq0 = seq;           // (this publisher's run, for bets when the game names none)
	let seqJson = null;         // the view `seq` currently names
	let ackedJson = null;       // the view the server is known to hold
	let lastSentAt = 0, stopped = false, finished = false, inflight = null, timer = null, warnedBig = false;
	let betAcked = null, betRun = null, betRunAt = 0;  // the bet report the server last took, and when the game it names was first seen
	let betMark = null;         // the progress that closes betting on this game (the server says, server/bets.mjs MARK)

	const read = () => {
		let snap = null, label = '';
		try { snap = getSnapshot(); } catch (e) { console.warn('[micatro/net] getSnapshot failed', e); }
		try { label = String(getLabel() ?? ''); } catch {}
		let json = 'null';
		try { json = JSON.stringify(snap ?? null); } catch (e) { console.warn('[micatro/net] snapshot is not JSON-able', e); }
		return { snap, label: label.slice(0, 48), json };
	};
	const setWatchers = (res) => {
		if (!res || !Array.isArray(res.watcherNames)) return;
		const names = res.watcherNames.slice(), n = +res.watchers || names.length;
		if (n === watchers && names.join(',') === watcherNames.join(',')) return;
		watchers = n; watcherNames = names;
		for (const cb of cbs) { try { cb(watchers, watcherNames); } catch {} }
	};
	async function push({ over = false, won = false, replay = null } = {}) {
		const now = Date.now();
		const b = betReport();
		if (b && b.run !== betRun) { betRun = b.run; betRunAt = now; }
		// a bet milestone goes out at once: a new game, its result, or a step forward while its betting window may be open
		// (not past the game's mark, nor its first few minutes: by then betting has closed and a step can wait for the beacon)
		const betOpen = now - betRunAt < BET_PROG_MS && !(betMark != null && betAcked && betAcked.prog >= betMark);
		const betDue = !!b && (!betAcked || betAcked.run !== b.run || betAcked.res !== b.res || (betAcked.prog !== b.prog && betOpen));
		// nobody watching and the beacon not due: not even the view is read (a game's getSnapshot may hand over the
		// events it gathered since the last call: they wait for the beacon)
		if (!over && !betDue && watchers === 0 && now - lastSentAt < BEACON_MS) return false;
		const { snap, label, json } = read();
		const tooBig = json.length > SNAPSHOT_MAX;
		if (tooBig && !warnedBig) { warnedBig = true; console.warn('[micatro/net] snapshot over ' + SNAPSHOT_MAX + ' chars — not broadcast'); }
		// (the last push always carries its view: when the player has already started another game, that game's publisher
		//  has written the row since, so a view the server once held for this seq may be gone)
		const needSnap = !tooBig && (over || json !== ackedJson);
		// watched: every change goes out, and an unchanged view is re-announced by the keep-alive
		if (!over && !betDue && watchers > 0 && !needSnap && now - lastSentAt < KEEPALIVE_MS) return false;
		if (needSnap && json !== seqJson) { seq++; seqJson = json; }
		const body = { seq, label, over, won: !!won, ...(opts.pvp ? { pvp: opts.pvp } : {}) };
		if (over && replay) body.replay = String(replay); // spectators of the finished run can watch its replay
		if (needSnap) body.snapshot = snap;
		if (b) body.bet = b;
		lastSentAt = now;
		const before = watchers;
		try {
			const res = await MP.call(opts.action || 'publish-micatro', body, over && json.length < 60_000 ? { keepalive: true } : {});
			if (res && res.ok) { if (needSnap) ackedJson = json; if (b) betAcked = b; if (typeof res.mark === 'number') betMark = res.mark; setWatchers(res); showRiding(res); }
		} catch { /* offline / timeout: the next tick retries (ackedJson unchanged) */ }
		return before === 0 && watchers > 0; // someone just arrived: look again at once (the view may have moved meanwhile)
	}
	function betReport() {
		if (opts.noBets) return null;   // (a game that takes no bets at all: Flatlands, by its owner's word)
		let b = null;
		try { b = opts.bet ? opts.bet() : null; } catch { b = null; }
		if (opts.bet && !b) return null;
		const run = String((b && b.run) || 'p' + seq0).replace(/[^A-Za-z0-9_.-]/g, '-').slice(0, 48);
		return { run, prog: Math.max(0, Math.floor(+(b && b.prog)) || 0), ...(b && ['win', 'lose', 'draw'].includes(b.res) ? { res: b.res } : {}), ...(b && b.pk ? { pk: String(b.pk) } : {}) };
	}
	let ridingShown = 0;
	function showRiding(res) {
		const n = +res.riding || 0;
		if (n === ridingShown) return;
		ridingShown = n;
		import('/site/bets.js').then(B => B.riding(n, +res.bettors || 0)).catch(() => {});
	}
	const loop = async () => {
		if (stopped) return;
		inflight = push();
		const arrived = await inflight; inflight = null;
		if (!stopped) timer = setTimeout(loop, arrived ? 0 : PUBLISH_MS);
	};
	timer = setTimeout(loop, 0);

	return {
		stop() { stopped = true; clearTimeout(timer); if (ridingShown) { ridingShown = 0; import('/site/bets.js').then(B => B.riding(0)).catch(() => {}); } },
		// the run ended: one last push with over:true (spectators see the result; the
		// runner's presence drops back to plain "online"), then the publisher stops.
		async finish({ won = false, replay = null } = {}) {
			if (finished) return;
			finished = true; stopped = true; clearTimeout(timer);
			if (inflight) await inflight.catch(() => {});
			await push({ over: true, won, replay });
		},
		onWatchers(cb) { cbs.add(cb); return () => cbs.delete(cb); },
		get watchers() { return watchers; },
		get watcherNames() { return watcherNames; },
	};
}

// ---------------------------------------------------------------- spectating
// startSpectate(username, { onSnapshot(snapshot, meta), onStatus(status, info) }) → { stop() }
//   meta/info: { seq, label, over, won, watchers, watcherNames, room }
//   status: 'connecting' | 'live' | 'not-live' (runner isn't broadcasting; keeps checking)
//         | 'full' (info.max; retries every 5s) | 'over' (final; polling stops)
//         | 'forbidden' (not your friend; polling stops) | 'login' (no account) | 'offline' (network; retries)
// onStatus fires on every status change, and again on 'live' when the watcher list changes.
// action: the read action (default 'micatro-state'; Scoundrel passes 'scoundrel-state', Pair of Pears 'pears-state')
export function startSpectate(username, opts = {}) {
	const { onSnapshot = () => {}, onStatus = () => {}, action = 'micatro-state' } = opts;
	const who = String(username || '').trim().toLowerCase();
	let stopped = false, timer = null, seq = null, status = null, delay = POLL_FAST_MS, lastWatchSig = '';
	const meta = { seq: null, label: '', over: false, won: false, watchers: 0, watcherNames: [], room: 'u:' + who, replay: null };
	const setStatus = (s, info = meta) => {
		const sig = s === 'live' ? (meta.watcherNames || []).join(',') + '|' + meta.label : '';
		if (s === status && sig === lastWatchSig) return;
		status = s; lastWatchSig = sig;
		try { onStatus(s, info); } catch (e) { console.warn('[micatro/net] onStatus threw', e); }
	};
	if (!isLoggedIn()) { setStatus('login', {}); return { stop() {} }; }
	if (!who) { setStatus('forbidden', {}); return { stop() {} }; }
	setStatus('connecting', {});
	// spectator bets: the widget for this game (site/bets.js; it stays when a match ends, to show how the bets settled)
	if (!opts.noBets) import('/site/bets.js').then(B => B.watch({ game: action.replace(/-state$/, ''), runner: who, call: (a, b) => MP.call(a, b) })).catch(() => {});

	const tick = async () => {
		if (stopped) return;
		let d;
		try { d = await MP.call(action, { username: who, seq }); }
		catch { d = null; }
		if (stopped) return;
		if (!d) { setStatus('offline', {}); delay = POLL_SLOW_MS; }
		else if (d.full) { setStatus('full', { max: d.max }); delay = POLL_IDLE_MS; }
		else if (d.error === 'slow down') { delay = POLL_IDLE_MS; }
		else if (d.error) { setStatus('forbidden', { error: d.error }); stopped = true; return; }
		else if (d.unchanged) {
			Object.assign(meta, { label: d.label ?? meta.label, over: !!d.over, won: !!d.won, replay: d.replay || meta.replay, watchers: d.watchers ?? meta.watchers, watcherNames: d.watcherNames || meta.watcherNames });
			delay = Math.min(POLL_SLOW_MS, delay + 500); // nothing new → ease off toward 2.5s
		} else if (d.snapshot == null && !d.seq) {
			seq = null; setStatus('not-live', {}); delay = POLL_SLOW_MS;
		} else {
			seq = d.seq;
			Object.assign(meta, { seq: d.seq, label: d.label || '', over: !!d.over, won: !!d.won, replay: d.replay || null, watchers: d.watchers || 0, watcherNames: d.watcherNames || [], room: d.room || meta.room });
			try { onSnapshot(d.snapshot, { ...meta }); } catch (e) { console.warn('[micatro/net] onSnapshot threw', e); }
			delay = POLL_FAST_MS;
		}
		if (d && !d.error && !d.full && (d.unchanged || d.snapshot != null || d.seq)) {
			if (meta.over) { setStatus('over', { ...meta }); stopped = true; return; }
			setStatus('live', { ...meta });
		}
		timer = setTimeout(tick, delay);
	};
	tick();
	return { stop() { stopped = true; clearTimeout(timer); } };
}

// ---------------------------------------------------------------- chat
// mountChat(container, { runner, spectator }) → { unmount(), clear(), el } | null
// Same rooms as Battlecards: the runner talks in 'u:<runner>' (friends read it);
// a spectator reads that room and chats with the other spectators in 'spec:<runner>'.
// The overlay is a fixed-position element; when `container` is given it's moved
// inside it (so the UI can own stacking/visibility).
export function mountChat(container, { runner, spectator = false } = {}) {
	if (!isLoggedIn()) return null;
	const r = String(runner || myName() || '').trim().toLowerCase();
	if (!r) return null;
	if (spectator) Chat.mount({ room: 'u:' + r, canPost: false, specRoom: 'spec:' + r });
	else Chat.mount({ room: 'u:' + r, canPost: true });
	const el = document.getElementById('mp-chat');
	if (container && el && el.parentNode !== container) container.appendChild(el);
	return { unmount: () => Chat.unmount(), clear: () => Chat.clear(), el };
}

// ---------------------------------------------------------------- leaderboard
// Scores are plain JS numbers that can overflow to Infinity (or a BigInt / numeric
// string from the engine): JSON can't carry Infinity, so it travels as the string
// 'Infinity' and the server clamps it to Number.MAX_VALUE. NaN is refused locally.
// A run's big-number score (a Decimal past 1e308, or its JSON string "1.234e450"; naneinf is 1e1000+)
// travels as that string; the server ranks it above every plain number.
const BIG_SCORE = /^\d(\.\d{1,20})?e\+?\d{1,20}(\.\d+)?(e\+?\d{1,3})?$/i;
function wireScore(score) {
	if (score && typeof score === 'object' && typeof score.toJSON === 'function') score = score.toJSON();
	if (typeof score === 'string' && BIG_SCORE.test(score.trim()) && !Number.isFinite(Number(score.trim()))) return score.trim();
	let n = typeof score === 'bigint' ? Number(score) : typeof score === 'string' ? Number(score.trim()) : +score;
	if (Number.isNaN(n)) return null;
	if (n === Infinity) return 'Infinity';
	return Math.max(0, n);
}

/** A run's mod ids, cleaned + sorted (the board groups identical mod sets). */
export function modList(mods) {
	return [...new Set((Array.isArray(mods) ? mods : []).filter(m => typeof m === 'string' && m).map(String))].sort();
}

// submitScore({score, ante, seed, back, stake, won, mods}) → {ok, better, best, rank} | {error}
// A run with mods posts to the separate Modded board (mode 'micatro_modded') with its mod list.
// A run with a CUSTOM DECK (the deck editor) is modded too: customDeck = the deck's name.
// badges: a won Pokermon run's {nuz:true, mono:'fire'} (ui/progress.js wireBadges) — client-reported, shape-checked by the server.
// pages: the run played with Pages (engine/pages.js; base game from engine rev 2): its board row says so.
export async function submitScore({ score, ante = 0, seed = '', back = '', stake = 0, won = false, mods = [], customDeck = '', replay = null, badges = null, pages = false } = {}) {
	if (!isLoggedIn()) return { error: 'not logged in' };
	const s = wireScore(score);
	if (s == null) return { error: 'bad score' };
	const ml = modList(mods);
	const cd = String(customDeck || '').slice(0, 32);
	const body = { mode: ml.length || cd ? 'micatro_modded' : 'micatro', score: s, ante, seed: String(seed || ''), back: String(back || ''), stake, won: !!won };
	if (ml.length) body.mods = ml;
	if (cd) body.customDeck = cd;
	if (pages === true) body.pages = true;
	if (replay && /^[a-f0-9]{8,20}$/.test(String(replay))) body.replay = String(replay); // the run's replay: the board row links to it
	if (won && badges && typeof badges === 'object' && (badges.nuz || badges.mono)) body.badges = { ...(badges.nuz ? { nuz: true } : {}), ...(badges.mono ? { mono: String(badges.mono) } : {}) };
	try { return await MP.call('run-score', body); }
	catch (e) { return { error: 'offline' }; }
}

// fetchLeaderboard({limit, modded}) → { top: [{name, score, ante, seed, back, stake, won, when, mods?}], you: {...best, rank} | null, me }
// sorted by score (desc), then ante (desc), then earliest. The server keeps the top 100, returns 50.
// modded:true reads the Modded board (each row carries its mod list).
export async function fetchLeaderboard({ limit = 50, modded = false } = {}) {
	if (!isLoggedIn()) return { top: [], you: null, me: null, error: 'not logged in' };
	try {
		const d = await MP.call('run-leaderboard', { mode: modded ? 'micatro_modded' : 'micatro' });
		if (!d || d.error) return { top: [], you: null, me: myName(), error: d?.error || 'bad response' };
		return { top: (d.top || []).slice(0, Math.max(0, limit | 0)), you: d.you || null, me: myName() };
	} catch { return { top: [], you: null, me: myName(), error: 'offline' }; }
}

// ---------------------------------------------------------------- custom decks
// The deck editor's saved decks live on the server for a signed-in player (one row,
// `micatrodecks:<user>` = {rev, decks: [{id, def, updated}]}); guests keep them in
// localStorage (ui/deckeditor.js). A put whose `rev` is stale gets 409 + the current
// row: the caller merges and retries (two devices never clobber each other).
//   fetchDecks() → {rev, decks} | {error}
//   saveDecks(decks, rev) → {ok, rev} | {error:'stale', rev, decks} | {error}
export async function fetchDecks() {
	if (!isLoggedIn()) return { error: 'not logged in' };
	try { const d = await MP.call('micatro-decks-get', {}); return d && !d.error ? { rev: d.rev || 0, decks: Array.isArray(d.decks) ? d.decks : [] } : { error: (d && d.error) || 'bad response' }; }
	catch { return { error: 'offline' }; }
}
export async function saveDecks(decks, rev = 0) {
	if (!isLoggedIn()) return { error: 'not logged in' };
	try { return (await MP.call('micatro-decks-put', { decks, rev })) || { error: 'bad response' }; }
	catch { return { error: 'offline' }; }
}

// The jokers' win (stake) stickers live on the account for a signed-in player (one durable row,
// `micatro_stickers:<user>` = {v:1, wins: {jokerKey: level 1..9}, rev, updatedAt}); ui/stickers.js keeps a
// localStorage copy as the offline cache. A put MERGES on the server (max per key) and returns the merged map.
// Both also return the admin's `revoked` stickers (and `earned`, their re-earn times), which stickers.js drops.
// Both send `maxLevel: 9` (this client knows the Elite sticker, level 9): without it the server answers with 9s shown as
// Gold (8), so an older client that drops unknown levels neither loses the sticker from view nor push-loops (mp.mjs).
//   fetchStickers() -> {wins, rev, revoked, earned, allStakes} | {error}   (allStakes: the account's all-stakes allowance)
//   saveStickers(wins, {keepalive, earned}) -> {ok, wins, rev, revoked, earned} | {error}
export async function fetchStickers() {
	if (!isLoggedIn()) return { error: 'not logged in' };
	try { const d = await MP.call('micatro-stickers-get', { maxLevel: 9 }); return d && !d.error && d.wins && typeof d.wins === 'object' && !Array.isArray(d.wins) ? { wins: d.wins, rev: d.rev || 0, revoked: d.revoked || {}, earned: d.earned || {}, allStakes: d.allStakes === true } : { error: (d && d.error) || 'bad response' }; }
	catch { return { error: 'offline' }; }
}
export async function saveStickers(wins, { keepalive = false, earned = null } = {}) {
	if (!isLoggedIn()) return { error: 'not logged in' };
	try { const d = await MP.call('micatro-stickers-put', earned && Object.keys(earned).length ? { wins, earned, maxLevel: 9 } : { wins, maxLevel: 9 }, keepalive ? { keepalive: true } : {}); return d && d.ok && d.wins && typeof d.wins === 'object' && !Array.isArray(d.wins) ? d : { error: (d && d.error) || 'bad response' }; }
	catch { return { error: 'offline' }; }
}

// ---------------------------------------------------------------- run replays
// A finished run's replay (micatro/js/replays.js packs the recipe). Upload needs an account; READING
// one is public (a share link opens logged-out too).
//   uploadReplay({code, meta, id?}) -> {ok, id} | {error}   (id: extend YOUR earlier upload of this run)
//   fetchReplay(id) -> {code, meta, by, when} | {error}
export async function uploadReplay({ code, meta = {}, id = null } = {}) {
	if (!isLoggedIn()) return { error: 'not logged in' };
	const body = { code: String(code || ''), meta };
	if (id && /^[a-f0-9]{8,20}$/.test(String(id))) body.id = String(id);
	try { const d = await MP.call('micatro-replay-put', body); return d && d.id ? { ok: true, id: d.id } : { error: (d && d.error) || 'bad response' }; }
	catch { return { error: 'offline' }; }
}
export async function fetchReplay(id) {
	if (!/^[a-f0-9]{8,20}$/.test(String(id || ''))) return { error: 'bad id' };
	try { const d = await MP.call('micatro-replay-get', { id: String(id) }); return d && d.code ? d : { error: (d && d.error) || 'not found' }; }
	catch { return { error: 'offline' }; }
}

// ---------------------------------------------------------------- Nuzlocke / Monotype record
// The record + achievements (ui/progress.js), account-saved in the row micatro_progress:<user>. The server MERGES a
// put (counts: max; types / achievements: union) and returns the merged record, so nothing goes backwards.
//   fetchProgress() → {progress} | {error}
//   saveProgress(progress, {keepalive}) → {ok, progress} | {error}
export async function fetchProgress() {
	if (!isLoggedIn()) return { error: 'not logged in' };
	try { const d = await MP.call('micatro-progress-get', {}); return d && d.progress ? { progress: d.progress } : { error: (d && d.error) || 'bad response' }; }
	catch { return { error: 'offline' }; }
}
export async function saveProgress(progress, { keepalive = false } = {}) {
	if (!isLoggedIn()) return { error: 'not logged in' };
	try { return (await MP.call('micatro-progress-put', { progress }, keepalive ? { keepalive: true } : {})) || { error: 'bad response' }; }
	catch { return { error: 'offline' }; }
}

// ---------------------------------------------------------------- completed challenges
// The ticked challenges (ui/challengesync.js), account-saved in the row micatro_challenges:<user> = {done: {id: ts}}.
// The server MERGES a put (union; earliest time per id) and returns the merged map, so nothing is un-completed.
//   fetchChallenges() -> {done, rev} | {error}
//   saveChallenges(done, {keepalive}) -> {ok, done, rev} | {error}
export async function fetchChallenges() {
	if (!isLoggedIn()) return { error: 'not logged in' };
	try { const d = await MP.call('micatro-challenges-get', {}); return d && !d.error && d.done && typeof d.done === 'object' && !Array.isArray(d.done) ? { done: d.done, rev: d.rev || 0 } : { error: (d && d.error) || 'bad response' }; }
	catch { return { error: 'offline' }; }
}
export async function saveChallenges(done, { keepalive = false } = {}) {
	if (!isLoggedIn()) return { error: 'not logged in' };
	try { const d = await MP.call('micatro-challenges-put', { done }, keepalive ? { keepalive: true } : {}); return d && d.ok && d.done && typeof d.done === 'object' ? d : { error: (d && d.error) || 'bad response' }; }
	catch { return { error: 'offline' }; }
}

// ---------------------------------------------------------------- the run in progress
// ONE active run per account (ui/runsync.js), the row micatro_run:<user>, so a run follows the player between devices.
//   fetchRun() -> {rev, run: {id, recipe, updatedAt, device, progress} | null, ended: [{id, actions, outcome, at}]} | {error}
//   saveRun({recipe, rev, device, progress, replace?, endless?, restore?}, {keepalive}) -> {ok, rev, wrote, run}
//       | {error: 'stale' | 'other' | 'behind' | 'ended', rev, run} (refused: see server/mp.mjs) | {error} (network)
//   clearRun({id, outcome, actions}) -> {ok, rev} | {error: 'other', rev, run} | {error}
export async function fetchRun() {
	if (!isLoggedIn()) return { error: 'not logged in' };
	try { const d = await MP.call('micatro-run-get', {}); return d && !d.error && typeof d.rev === 'number' ? { rev: d.rev, run: d.run || null, ended: Array.isArray(d.ended) ? d.ended : [] } : { error: (d && d.error) || 'bad response' }; }
	catch { return { error: 'offline' }; }
}
export async function saveRun(body, { keepalive = false } = {}) {
	if (!isLoggedIn()) return { error: 'not logged in' };
	try { return (await MP.call('micatro-run-put', body, keepalive ? { keepalive: true } : {})) || { error: 'bad response' }; }
	catch { return { error: 'offline' }; }
}
export async function clearRun({ id, outcome, actions = 0 } = {}) {
	if (!isLoggedIn()) return { error: 'not logged in' };
	try { return (await MP.call('micatro-run-clear', { id, outcome, actions })) || { error: 'bad response' }; }
	catch { return { error: 'offline' }; }
}

// ---------------------------------------------------------------- refused actions (testing aid)
// The actions the engine refused (micatro/js/refusedlog.js batches them): appended to refused:<user>:<YYYYMMDD>.
// Quiet: signed out sends nothing, and every failure is swallowed (a lost batch is only a lost log line).
export async function sendRefused(entries, { keepalive = false } = {}) {
	if (!isLoggedIn() || !Array.isArray(entries) || !entries.length) return { error: 'skip' };
	try { return (await MP.call('micatro-refused', { entries }, keepalive ? { keepalive: true } : {})) || { error: 'bad response' }; }
	catch { return { error: 'offline' }; }
}

// ---------------------------------------------------------------- multiplayer (PvP)
// The lobby + match referee (server/micatro_pvp.mjs): mtpvp-create / peek / join / leave / mine / update / sync / ready /
// hand / blind / forfeit / rematch. Returns the server's JSON ({error} on a refusal); null when offline.
export async function pvpCall(action, body = {}) {
	try { return await MP.call(action, body); } catch (e) { return null; }
}
