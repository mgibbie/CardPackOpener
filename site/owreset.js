// owreset.js — owner tool: wipe the overworld save and start the intro again.
//
// Built for replaying the opening while hunting onboarding bugs, so it has to be
// exact about scope: the Pokemon world goes, Battlecards and the login do not.
//
// THREE THINGS THIS HAS TO GET RIGHT.
//
// 1. AN ALLOWLIST, NOT A PREFIX SWEEP. Both halves of the site use the
//    `magepunk_` prefix, and `magepunk_class_v1` is WRITTEN by the Battlecards
//    deck builder and only READ by the overworld — a sweep would delete a
//    Battlecards setting. So the keys are listed one by one, and KEEP is listed
//    too, so the next reader can see what was considered and spared.
//
// 2. THE SERVER COPY, CLEARED FIRST. The overworld save is mirrored to D1
//    (`ow:<user>`), and main.js's hydrateOw() treats the SERVER as authoritative
//    on boot — it overwrites localStorage from it. Clearing only the browser
//    would look like it worked and then quietly restore the old game on the next
//    load. `ow-save` replaces the stored blob outright, so an empty object wipes
//    it, and it is awaited before the redirect.
//
// 3. OWNERSHIP RE-VERIFIED SERVER-SIDE. The tile is revealed from the cached
//    username, which is a convenience only; this asks the server before touching
//    anything, the same way the map editor and sprite tuner do.
import * as MP from '../battlecards/mpmode.js';

// Everything the overworld owns. Ordered roughly as the game builds it up.
export const OW_RESET_KEYS = [
	// who and where you are
	'magepunk_region', 'magepunk_starter', 'magepunk_rival', 'magepunk_name', 'magepunk_pos_v1',
	// the story itself — flags, vars, fired one-shots
	'magepunk_story', 'magepunk_plot_fired',
	// your POKeMON
	'magepunk_party_v1', 'magepunk_box_v1', 'magepunk_daycare',
	// progression
	'magepunk_badges_v1', 'magepunk_hof', 'magepunk_defeated_v1', 'magepunk_rematch_v1',
	'magepunk_flypoints', 'magepunk_playtime',
	// pockets
	'magepunk_bag_v1', 'magepunk_money', 'magepunk_itemnames_v1', 'magepunk_repel_v1',
	// trades: what this game has handed to a trade and not yet heard the end of, and the deliveries already taken in
	'magepunk_trade_journal_v1', 'magepunk_trade_applied_v1', 'magepunk_mailtrade_v1',
	// a spectator bet of this game's things (server/bets.mjs): what was handed to one and not yet heard the end of
	'magepunk_bet_journal_v1',
	// a sale of this game's things for stars (server/sell.mjs): the same, for the Inventory's sell ribbon
	'magepunk_sell_journal_v1',
	// the Game Corner's COIN CASE and a live Safari Game
	'magepunk_coins_v1', 'magepunk_safari_v1',
	// what you have picked up off the ground, and what has regrown
	'magepunk_collected_v1', 'magepunk_berrytimes_v1',
	// the dex (national seen/caught + claimed milestones + the Unown-letter dex)
	'magepunk_dex_v1', 'magepunk_dexclaims_v1', 'magepunk_unown_v1',
	// Battle Frontier
	'magepunk_bp', 'magepunk_frontier_best', 'magepunk_frontier_streaks', 'magepunk_frontier_symbols',
	// Contest rank progress (ribbons + condition live on the mons themselves)
	'magepunk_contest_v1',
	// the POKeBLOCK CASE's 40 slots and the BERRY BLENDER's max-RPM records
	'magepunk_pokeblocks_v1', 'magepunk_blender_records_v1',
	// the minigame venues: a running Bug-Catching Contest, Trick House stage,
	// and which Ruins of Alph puzzles are solved
	'magepunk_bugcontest_v1', 'magepunk_trickhouse_v1', 'magepunk_ruins_v1',
	// the living world: where the roamers are (and their wounds), shoal digs
	'magepunk_roamers_v1', 'magepunk_shoal_v1',
	// the radio's daily draws (Buena's Blue Points, the Lucky Channel) + Trainer ID
	'magepunk_buena_v1', 'magepunk_lottery_v1', 'magepunk_tid',
	// your secret base (the spot + decorations; the server holds a copy too)
	'magepunk_base_v1', 'magepunk_decor_v1',
	// the Crystal player's-room decorations (bed / poster / ... slots)
	'magepunk_crystal_deco_v1',
	// Trainer Tower: the climb under way, the best times and which prizes are yours; Trainer Hill best times; the one-shot venue events (generator, fossils,
	// ruins inscriptions, soot sack + ash); a playing glass flute
	'magepunk_trainertower_v1', 'magepunk_trainerhill_v1', 'magepunk_events_v1', 'magepunk_flute_v1',
	// the adventure journal, the last repel used, and a battle left mid-fight
	// (the battle snapshot used to survive a reset — a fresh save would then try
	// to resume a fight belonging to the deleted game)
	'magepunk_journal_v1', 'magepunk_repellast', 'magepunk_battle_v1',
	// ...and the id of the last battle that ended (a stale snapshot of it is refused)
	'magepunk_battle_ended_v1',
	// where you wake up after blacking out (the last POKeMON CENTER you healed at)
	'magepunk_healpoint_v1',
	// the save-sync revision: which copy of this game is newer. It rides along
	// with the snapshot (so it reaches the server and every other device) and a
	// reset must clear it too — a fresh game starting at a high revision would
	// outrank, and silently replace, the server copy it was meant to leave alone.
	'magepunk_ow_rev',
	// The two companions of the revision, added with it and missed at the time —
	// the completeness check below is exactly what catches that.
	//   magepunk_ow_conflict: the preserved losing copy of a same-revision
	//     divergence. Keeping it across a deliberate wipe would leave a stale
	//     "this game moved on elsewhere" record attached to a game that no longer
	//     exists. (The no-discarding rule this stash serves is about ordinary
	//     reconciliation, not about the owner explicitly asking for a wipe.)
	//   magepunk_owsync_log: the ?synclog=1 diagnostic ring buffer. Pure
	//     diagnostics about a save that is being erased.
	'magepunk_ow_conflict',
	//   magepunk_ow_conflict_archive: a pre-fix NESTED stash, kept whole (local
	//     only) when it was flattened, so the migration dropped nothing.
	'magepunk_ow_conflict_archive',
	//   magepunk_ow_story_conflict: the local STORY a same-revision tie set aside
	//     when it was a strict regression of the server's (local only).
	'magepunk_ow_story_conflict',
	'magepunk_owsync_log',
	// which trainers' post-battle beats have already been attempted. Part of the
	// save: without it a reset would replay every beat the catch-up can reach.
	'magepunk_postbattle_v1',
	// the PHONE: whether you have it, who is in it, their rematch/gift state
	'magepunk_phone_v1',
];

// Deliberately spared, and why. Kept as data so the test can assert it.
export const OW_KEEP_KEYS = {
	magepunk_mp_token_v1: 'your login — clearing it would sign you out',
	magepunk_mp_state_v1: 'the cached account state that goes with the token',
	magepunk_class_v1: 'BATTLECARDS: written by the deck builder, only read by the overworld',
	magepunk_settings: 'preferences (text speed, auto-run) — not progress, and annoying to lose on every run',
	magepunk_keys_v1: 'custom key bindings — a device preference, like the volume sliders',
	magepunk_replays_v1: 'BATTLECARDS replay tapes: the overworld never resets them, it only drops them to make room when a party save hits a full store',
	magepunk_ow_import_backup: 'the game a save import replaced: a safety copy that never syncs, so the import stays reversible',
	magepunk_ow_import_result: 'the outcome of the last save import (sessionStorage, not localStorage): diagnostics only',
	magepunk_gift_claims_v1: 'gifts this device has asked the server for and not yet heard back about: a note that lets it ask again with the same key, so a lost answer does not lose the gift. It belongs to the account, not to the journey',
	magepunk_ow_battle_tapes_v1: 'overworld battle REPLAYS (ow_battletape.js): what you watched, not progress; a new journey keeps them, and a full store drops them first (party.js EXPENDABLE)',
	magepunk_ow_journeys_v1: 'overworld JOURNEY replays (ow_worldcast.js: each play session as a position/scene tape): what you did, not progress; a new journey keeps them, and a full store drops them first (party.js EXPENDABLE)',
	magepunk_pocket_found_v1: 'POCKET ENHANCED: the cards a catch gave that it has not shown yet. The cards are already in its collection; a new journey does not take them back',
};

export function resetPlan() {
	const present = OW_RESET_KEYS.filter(k => { try { return localStorage.getItem(k) != null; } catch (e) { return false; } });
	return { keys: OW_RESET_KEYS, present };
}

// Wipe it. Returns { ok, cleared, server } or throws.
export async function resetOverworld() {
	// the SERVER first: hydrateOw() would otherwise restore the old save on boot
	let server = 'skipped';
	try {
		// `force`: the server refuses an empty blob over a populated save (a buggy
		// client must not be able to blank a real game). This wipe is deliberate.
		await MP.call('ow-save', { ow: {}, force: true });
		server = 'cleared';
	} catch (e) {
		// no network / logged out. The local wipe is still worth doing, but say so —
		// silently half-resetting is how you end up debugging a ghost.
		server = 'FAILED: ' + String(e?.message || e).slice(0, 80);
	}
	let cleared = 0;
	for (const k of OW_RESET_KEYS) {
		try { if (localStorage.getItem(k) != null) { localStorage.removeItem(k); cleared++; } } catch (e) {}
	}
	return { ok: true, cleared, server };
}

export function mount(anchorEl) {
	if (!anchorEl) return;
	anchorEl.addEventListener('click', async (ev) => {
		ev.preventDefault();
		let username = '';
		try { username = (await MP.call('state'))?.state?.username || ''; } catch (e) {}
		if (username !== 'mgibbie') { alert('Resetting the overworld is an owner tool.'); return; }

		const { present } = resetPlan();
		const kept = Object.entries(OW_KEEP_KEYS).map(([k, why]) => `  • ${k} — ${why}`).join('\n');
		const ok = confirm(
			`Reset your OVERWORLD game?\n\n`
			+ `This deletes your Pokemon world and starts the intro over:\n`
			+ `party and boxes, badges, bag and money, the Pokedex, story flags,\n`
			+ `region and starter, fly points, Battle Frontier records.\n`
			+ `${present.length} of ${OW_RESET_KEYS.length} saved items are currently set.\n\n`
			+ `It also clears the server copy, so it will not come back on the next load.\n\n`
			+ `NOT touched:\n${kept}\n\n`
			+ `Battlecards — decks, collection, gold, run modes — is untouched.\n\n`
			+ `This cannot be undone. Continue?`);
		if (!ok) return;

		const r = await resetOverworld();
		if (String(r.server).startsWith('FAILED')) {
			alert(`Cleared ${r.cleared} local items, but the SERVER copy could not be cleared:\n${r.server}\n\n`
				+ `Your old game may come back on the next load. Check you are online and try again.`);
			return;
		}
		location.href = '/overworld/';
	});
}
