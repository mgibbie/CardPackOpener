// ow_frontier.js — the Battle Frontier: the seven facilities, challenge runs and streaks, the Factory spectator publish, and the end-of-run flow.
// Split out of main.js (Plans/MAIN_JS_SPLIT_PLAN.md, phase 3); cut and paste only.
import * as Chat from '../battlecards/chat.js';
import * as MP from '../battlecards/mpmode.js';
import * as Badges from './badges.js';
import * as BUI from './battleui.js';
import * as BC from '../site/ui/canvas.js';   // the site's Balatro-style kit (the watching badge)
import * as Frontier from './frontier.js';
import * as OB from './ow_bets.js';
import { brainPicture } from './ow_brains.js';
import { settleGambler } from './ow_frontier_town.js';
import { battle, dialog, pvp, sctx, world } from './ow_core.js';
import { syncOverworldAchievements } from './ow_saves.js';
import { S } from './ow_state.js';
import { chooseTeam, foePair, tooFew } from './ow_tower.js';
import { healParty, leadMon, saveParty } from './party.js';
import * as Dex from './pokedex.js';
// main.js's own declarations (a safe cycle: only used inside functions)
import { openBpShop } from './ow_menukeys.js';
import { noteFactoryFoe, noteFactoryRun, openFactoryBetween, openFactoryEnd, openFactorySwap } from './ow_factory.js';   // (the Battle Factory's own screens)
import {
	MP_ON,
} from './main.js';

// ---------- BATTLE FRONTIER (7 facilities) ----------
// Each facility is a variation on a shared streak/BP core (see FACILITIES in
// frontier.js): heal-or-endurance, endless-or-fixed-rounds, your-team-or-rentals.
// Lobby reception counters (attendant tiles) that start each facility's challenge:
// `tiles` = the reception counter that starts the challenge; `bp` = a side attendant
// (a real lobby NPC's tile) who runs the BP EXCHANGE; `modes` = a counter that holds something else than the first one
// (null: nothing yet).
export const FACILITY_LOBBIES = {
	MAP_BATTLE_FRONTIER_BATTLE_TOWER_LOBBY:   { facility: 'tower',   tiles: [[6, 5], [10, 5], [14, 5], [18, 5]], bp: [[23, 5]],
		modes: { '10,5': 'towerdoubles', '14,5': 'towermultis', '18,5': null } },   // (the fourth is for four players on link cables)
	MAP_BATTLE_FRONTIER_BATTLE_DOME_LOBBY:    { facility: 'dome',    tiles: [[5, 10], [17, 10]], bp: [[1, 11]] },
	MAP_BATTLE_FRONTIER_BATTLE_FACTORY_LOBBY: { facility: 'factory', tiles: [[4, 7], [14, 7]], bp: [[3, 11]] },
	MAP_BATTLE_FRONTIER_BATTLE_PALACE_LOBBY:  { facility: 'palace',  tiles: [[5, 6], [19, 6]], bp: [[18, 10]] },
	MAP_BATTLE_FRONTIER_BATTLE_ARENA_LOBBY:   { facility: 'arena',   tiles: [[7, 7]], bp: [[2, 10]] },
	MAP_BATTLE_FRONTIER_BATTLE_PIKE_LOBBY:    { facility: 'pike',    tiles: [[5, 5]], bp: [[10, 9]] },
	MAP_BATTLE_FRONTIER_BATTLE_PYRAMID_LOBBY: { facility: 'pyramid', tiles: [[7, 12]], bp: [[2, 15]] },
	// the three Battle Tents — each lobby's Attendant stands at (6,5). No `bp`
	// row: the BP EXCHANGE stays a Frontier facility, the tents only pay it out.
	MAP_SLATEPORT_CITY_BATTLE_TENT_LOBBY:  { facility: 'slateporttent',  tiles: [[6, 5]] },
	MAP_VERDANTURF_TOWN_BATTLE_TENT_LOBBY: { facility: 'verdanturftent', tiles: [[6, 5]] },
	MAP_FALLARBOR_TOWN_BATTLE_TENT_LOBBY:  { facility: 'fallarbortent',  tiles: [[6, 5]] },
};
// Sinnoh's Battle Frontier is the same seven halls, laid out tile for tile as Hoenn's, under its own map ids.
for (const [id, row] of Object.entries(FACILITY_LOBBIES)) if (id.startsWith('MAP_BATTLE_FRONTIER_')) FACILITY_LOBBIES[id.replace('MAP_', 'MAP_SINNOH_')] = row;
/** What the counter at (x, y) of a lobby holds: a facility's id, or null when it is closed. */
export const counterHolds = (lobby, x, y) => { const m = lobby.modes?.[`${x},${y}`]; return m === undefined ? lobby.facility : m; };
export const frontier = { active: false, streak: 0, cfg: null, runParty: null, partner: null };
// heal a team IN MEMORY without persisting — used between Frontier bouts so the run
// party (which may be generated RENTALS) never overwrites the real saved party
function healTeam(team) {
	for (const m of (team || [])) { if (!m) continue; m.curHP = m.maxHP; m.status = null; for (const mv of m.moves || []) mv.pp = mv.maxPp; }
}
function facLevel(cfg) {
	const base = Math.min(Badges.MAX_LEVEL, Math.max(50, ...((S.party || []).filter(Boolean).map(m => m.level || 50))));
	if (cfg.level === 50) return 50;
	if (cfg.level === 'party+5') return Math.min(Badges.MAX_LEVEL, base + 5);
	return base;
}
// ---- spectate broadcast: publish a board snapshot of the run so friends can watch ----
export let frontierSeq = 0, frontierLastSnap = '', frontierPubTimer = null, frontierWatchers = 0;
/** What an ordinary battle (wild, trainer, a contest's or the Safari's) is called on a friend's live list and screen. */
export function battleLabel() {
	const a = battle.active; if (!a) return '';
	const who = a.info && a.info.displayName ? String(a.info.displayName) : a.foe ? 'Wild ' + (a.foe.name || 'POKeMON') : 'Battle';
	return (who + (world.current && world.current.map && world.current.map.name ? ' · ' + world.current.map.name : '')).slice(0, 48);
}
/** A battle anyone's friends can watch now: a Frontier run, or any battle outside a match against a friend (owner,
 *  2026-11-19: "every single mode of every game has spectation"). */
export const castable = () => frontier.active || (!!battle.active && !pvp.blocking);
export function factorySnapshot() {
	if (!castable()) return null;
	const base = frontier.active ? { facility: frontier.cfg?.name || '', streak: frontier.streak, bp: Frontier.getBP() } : { kind: 'battle', facility: battleLabel() };
	const a = battle.active;
	if (!a || !a.me || !a.foe) return { ...base, waiting: true };
	const mon = m => m ? { name: m.name, level: m.level, species: m.speciesId, curHP: m.curHP, maxHP: m.maxHP, status: m.status || null, types: m.types || [] } : null;
	const team = arr => (arr || []).map(m => ({ curHP: m.curHP, maxHP: m.maxHP }));
	return { ...base, me: mon(a.me), foe: mon(a.foe), meBoosts: a.meBoosts, foeBoosts: a.foeBoosts, meTeam: team(a.party), foeTeam: team(a.foes), msg: a.msg || '' };
}
// BEACON while nobody watches. Every publish is a paid server request, and most battles are watched by nobody: a
// snapshot every 1.2 s was ~50 calls a minute per battle for an empty room. So while the last answer said 0 watchers,
// the tick sends only a KEEP-ALIVE every CAST_KEEPALIVE_MS (it keeps the battle on friends' live lists, the server
// keeps the last board for a watcher who arrives, and the answer carries the watcher count). The board itself rides
// along on that same call when it changed since it was last sent (a request is the cost, not its bytes), and the first
// real board of a battle goes out at once. Once someone watches, every tick (1.2 s) publishes, as before.
export const CAST_KEEPALIVE_MS = 10_000;
let castSentSnap = null, castSentAt = 0, castSentBoard = false;   // the board last sent, when anything was last sent (0 = new cast), and whether a real board (not 'waiting') has gone out
let castSentBet = '';   // (spectator bets: the bet report last sent; ow_bets.js)
function castReset() { castSentSnap = null; castSentAt = 0; castSentBoard = false; castSentBet = ''; }
function frontierPublish(over) {
	if (!MP_ON) return;
	const snap = over ? null : factorySnapshot();
	const s = JSON.stringify(snap);
	if (s !== frontierLastSnap) { frontierLastSnap = s; frontierSeq++; }
	const now = Date.now();
	const changed = s !== castSentSnap;
	const isBoard = !!snap && !snap.waiting;
	const firstBoard = isBoard && !castSentBoard;
	// SPECTATOR BETS (ow_bets.js): the battle or the Frontier run as a bet report rides on every publish. It changes only a
	// few times (its turn up to the milestone that closes betting, then its result), and a change goes out at once while
	// stars ride on it, so a result settles the bets even when nobody is watching any more
	const bet = OB.frontierOn() ? OB.frontierReport() : OB.battleReport(over), betJ = JSON.stringify(bet);
	const betDue = betJ !== castSentBet && OB.ridingNow() > 0;
	if (!over && frontierWatchers <= 0 && castSentAt && now - castSentAt < CAST_KEEPALIVE_MS && !firstBoard && !betDue) return;   // unwatched: not due
	const keep = !over && frontierWatchers <= 0 && !changed;   // unwatched and the server already has this board
	castSentAt = now; castSentSnap = over ? null : s; castSentBoard = castSentBoard || isBoard;
	castSentBet = betJ;
	if (over) castReset();
	MP.call('publish-factory', keep
		? { snapshot: null, keep: true, label: frontier.active ? (frontier.cfg?.name || 'BATTLE FRONTIER') : battleLabel() || 'Battle', seq: frontierSeq, ...(bet ? { bet } : {}) }
		: { snapshot: snap, label: frontier.active ? (frontier.cfg?.name || 'BATTLE FRONTIER') : battleLabel() || 'Battle', seq: frontierSeq, over: !!over, ...(bet ? { bet } : {}) })
		.then(d => {
			if (d && typeof d.watchers === 'number') frontierWatchers = d.watchers;
			if (d && typeof d.riding === 'number') OB.showRiding('cast', over ? 0 : d.riding);   // (the player's "★ N riding" badge; gone with the battle)
		})
		.catch(() => { });
}
function startFrontierPublish() {
	if (!MP_ON || frontierPubTimer) return;
	frontierWatchers = 0; castReset();
	const uname = S.mpAccount?.username; // runner + spectators share the run's chat room
	if (uname && !Chat.active()) Chat.mount({ room: 'u:' + uname, canPost: true });
	const tick = () => { frontierPublish(false); frontierPubTimer = frontier.active ? setTimeout(tick, 1200) : null; };
	tick();
}
function stopFrontierPublish() {
	if (frontierPubTimer) { clearTimeout(frontierPubTimer); frontierPubTimer = null; }
	OB.frontierEnd();   // (spectator bets: the last push carries the run's result)
	frontierPublish(true); // final "run over" push so watchers see it end promptly
	frontierWatchers = 0;
	if (Chat.active()) Chat.unmount();
}
// ---- every other battle is broadcast the same way: from its first frame to its end, while signed in (the heartbeat says
// `factory:<label>` meanwhile, so it is on friends' live lists and opens in the same spectator view)
let battleCasting = false;
export function battleCastTick() {
	if (!MP_ON || frontierPubTimer) return;   // (a Frontier run publishes itself)
	const on = !frontier.active && !!battle.active && !pvp.blocking;
	if (on) {
		if (!battleCasting) { battleCasting = true; frontierWatchers = 0; castReset(); const uname = S.mpAccount?.username; if (uname && !Chat.active()) Chat.mount({ room: 'u:' + uname, canPost: true }); }
		frontierPublish(false);
	} else if (battleCasting) {
		battleCasting = false; frontierPublish(true); frontierWatchers = 0;
		if (Chat.active()) Chat.unmount();
	}
}
export function startBattleCast() { setInterval(battleCastTick, 1200); }
/** The battle that just ended was kept as a replay on the account (ow_battletape.js): the friends who watched it are told,
 *  with one more "over" push that carries its id (their viewer offers to watch it again). */
export function noteReplay(id, tries = 0) {
	if (!MP_ON || frontierPubTimer || !/^[a-f0-9]{8,20}$/.test(String(id || ''))) return;
	if (battleCasting) { if (tries < 6) setTimeout(() => noteReplay(id, tries + 1), 1300); return; }   // (the broadcast's own last push goes first)
	frontierSeq++;
	MP.call('publish-factory', { snapshot: null, label: 'Battle', seq: frontierSeq, over: true, replay: id }).catch(() => { });
}
// a "N watching" badge on the runner's own screen while friends are spectating
export function drawWatchingBadge(W, H, n = frontierWatchers) {
	const u = H / 480;
	const label = `\u{1F441} ${n} watching`;
	sctx.font = `${Math.round(15 * u)}px m6x11plus, monospace`;
	sctx.textAlign = 'left';
	const w = sctx.measureText(label).width + 20 * u, h = 26 * u, x = W - w - 12 * u, y = 12 * u;
	// a kit chip: the panel on its lip, the attention-orange outline, white m6x11 with its shadow
	BC.panel(sctx, x, y, w, h, u, { r: 9, lip: 3, outline: BC.C.attn, outlineWidth: 2 });
	BC.text(sctx, label, x + 10 * u, y + 18 * u, u, { size: 15 });
}

/** `team` = { picks, partner }: who goes into a MULTI BATTLE. It is asked for when it is not given. */
export function startFacility(id, team) {
	const cfg = Frontier.FACILITIES[id];
	if (!cfg || !S.party || !leadMon(S.party) || frontier.active || battle.blocking) return;
	if (cfg.double && tooFew()) { dialog.open(`You need two POKeMON that can fight for the ${cfg.name}.`); return; }
	if (cfg.partner && !team) { chooseTeam(facLevel(cfg), t => startFacility(id, t)); return; }
	const runParty = team ? team.picks : cfg.rental ? Frontier.genTeam(battle.data, facLevel(cfg), cfg.size) : S.party;
	if (cfg.rental && !runParty.length) { dialog.open('No rental POKeMON are available right now.'); return; }
	frontier.active = true; frontier.streak = 0; frontier.cfg = cfg; frontier.id = id; frontier.runParty = runParty; frontier.partner = team?.partner || null;
	OB.frontierBegin(cfg);   // (spectator bets: one market on the whole run)
	startFrontierPublish();
	if (S.factoryStandalone) { noteFactoryRun(); frontierNext(); return; }   // (the standalone game: straight into the battle)
	const intro = frontier.partner ? `The ${cfg.name} challenge begins!\n\nYou and ${frontier.partner.name} go in together.` : cfg.rental ? `The ${cfg.name} challenge begins!\n\nYou’ll battle with a set of RENTAL POKeMON.`
		: cfg.heal ? `The ${cfg.name} challenge begins!\n\nBattle on — and don’t lose!`
			: `The ${cfg.name} challenge begins!\n\nNo healing between bouts — endure!`;
	dialog.open(intro, frontierNext);
}
// backward-compatible alias (the Battle Tower)
export function startFrontierChallenge() { startFacility('tower'); }
export function frontierNext() {
	if (!frontier.active) return;
	const cfg = frontier.cfg;
	// Pike: some steps are a lucky room (free BP, no battle)
	if (cfg.rooms && Math.random() < 0.22) {
		Frontier.addBP(1);
		dialog.open('A hidden chamber! You pocket 1 BP and press deeper.', frontierNext);
		return;
	}
	if (cfg.heal) { healTeam(frontier.runParty); healTeam(frontier.partner?.party); } // in-memory (rentals must not be saved)
	// at streak 7 / 21, or in the last round of the Dome and the Arena, the FRONTIER BRAIN challenges you (a tougher team)
	const round = frontier.streak + 1;
	const tier = Frontier.brainTier(round, frontier.id);
	const brain = tier ? Frontier.BRAINS[frontier.id] : null;
	const lv = facLevel(cfg) + (tier ? 8 : 0), own = tier ? Frontier.brainTeam(battle.data, frontier.id, tier, lv) : [];
	const pair = cfg.partner ? foePair(lv) : null;
	const foe = own.length ? own : pair ? pair.foe : Frontier.genTeam(battle.data, lv, cfg.size);
	if (!foe.length) { endFacility(); return; }
	for (const m of foe) Dex.markSeen(m.speciesId);
	const info = { displayName: brain ? brain.name : pair ? pair.name : 'FRONTIER TRAINER', defeatText: '', money: 0, boss: !!brain, noBag: true, noExp: true };   // (as in the original: no items, no EXP and no EVs)
	if (cfg.double) info.double = true;
	if (frontier.partner) info.partner = frontier.partner;
	if (cfg.rental) noteFactoryFoe(foe, info.displayName);   // (one of them can be yours after the win)
	if (S.factoryStandalone) { runFrontierBattle(foe, info, tier, brain); return; }   // (its own screen has announced the Brain)
	if (brain) dialog.open(`The ${cfg.name} BRAIN, ${brain.title} ${brain.name}, blocks your path!`, () => runFrontierBattle(foe, info, tier, brain), brainPicture(frontier.id));
	else runFrontierBattle(foe, info, null, null);
}
function runFrontierBattle(foe, info, tier, brain) {
	const cfg = frontier.cfg;
	battle.endSpec = null;   // frontier runs have their own state machine — never snapshot these
	battle.startTrainer(frontier.runParty, foe, info, result => {
		if (result !== 'victory') { OB.frontierBout(false); endFacility(true); return; }
		frontier.streak++; Frontier.addBP(cfg.bpWin); Frontier.recordStreak(frontier.streak, frontier.id);
		OB.frontierBout(true, frontier.streak);
		if (!cfg.rental) saveParty(S.party);
		if (S.factoryStandalone) {
			if (brain) { Frontier.addBP(10); Frontier.earnSymbol(frontier.id, tier); syncOverworldAchievements(); }
			openFactoryBetween(cfg.bpWin + (brain ? 10 : 0), brain && tier);
			return;
		}
		// a rental run: after each win, one of your rentals can be traded for one of the beaten team's
		const next = cfg.rental ? () => openFactorySwap(frontierNext) : frontierNext;
		const cont = () => {
			if (Number.isFinite(cfg.rounds)) {
				if (frontier.streak >= cfg.rounds) { Frontier.addBP(cfg.bonus || 0); completeFacility(); }
				else dialog.open(`${cfg.unit || 'Round'} ${frontier.streak} won!  (+${cfg.bpWin} BP)`, next); // fixed run auto-continues
			} else {
				dialog.open(`Win streak: ${frontier.streak}!  (+${cfg.bpWin} BP)\n\nBattle on?   Z = Continue   X = Rest`, declined => {
					if (declined === 'x') endFacility(); else next();
				});
			}
		};
		if (brain) {
			Frontier.addBP(10); Frontier.earnSymbol(frontier.id, tier);
			syncOverworldAchievements(); // a Frontier Brain fell — a new symbol to surface
			dialog.open(`Incredible — you defeated ${brain.name}!\n\nYou earned the ${tier.toUpperCase()} SYMBOL!   (+10 BP)`, cont, brainPicture(frontier.id));
		} else cont();
	});
}
function completeFacility() {
	const cfg = frontier.cfg;
	settleGambler(frontier.id, frontier.streak);
	frontier.active = false; frontier.streak = 0; frontier.partner = null; stopFrontierPublish();
	healParty(S.party);
	frontierEndDialog(`You conquered the ${cfg.name}!\n\nAll ${cfg.rounds} rounds won — bonus +${cfg.bonus || 0} BP!\nTotal BP: ${Frontier.getBP()}`);
}
export function endFacility(lost) {
	const cfg = frontier.cfg, s = frontier.streak;
	settleGambler(frontier.id, s);
	frontier.active = false; frontier.partner = null; frontier.streak = 0; stopFrontierPublish();
	if (S.factoryStandalone) { openFactoryEnd(s, lost); return; }
	healParty(S.party);
	frontierEndDialog(`Your ${cfg ? cfg.name : 'FRONTIER'} challenge ends.\n\nStreak this run: ${s}   (best: ${Frontier.bestStreakOf(frontier.id)})\nTotal BP: ${Frontier.getBP()}`);
}
// at run end: offer the BP EXCHANGE (spend what you just earned)
function frontierEndDialog(msg) {
	dialog.open(msg + '\n\nSpend BP now?   Z = BP SHOP   X = Leave', declined => {
		if (declined !== 'x') openBpShop();
	});
}
