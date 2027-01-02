// select-changed.mjs — which gate suites a change can affect (the QUICK gate).
//
// The full overworld gate is ~170 suites and ~35 minutes serial on a small
// machine. Most changes touch one area, so `run-all.mjs --changed` runs:
//   1. every suite whose own file (or a helper it imports) changed,
//   2. every suite that NAMES something the change touched: an identifier
//      defined or edited in a changed hunk, the enclosing function of a hunk,
//      a quoted action/key string on a changed line, or the changed module's
//      file name,
//   3. a fixed SMOKE set (~1 minute) that boots the game and walks the core
//      loops, whatever changed,
// and falls back to the FULL gate when a change touches shared core files (or
// the selection machinery itself), where "which suites care" is everything.
// The full gate still runs before big batches / overnight; this is the
// per-merge check.
import { execSync } from 'child_process';
import { readFileSync, existsSync } from 'fs';
import { dirname, join, basename } from 'path';
import { fileURLToPath } from 'url';
import { gateSuites } from './gate-shard.mjs';
import { PARTS, partSuiteName, partsOfTestFile } from './micatro_engine_parts.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const ROOT = join(here, '../..');

// ~1 minute, broad: boot, saves, reset, battles, progression, menus, warps
export const SMOKE = [
	'boot_smoke.mjs', 'savesafety_test.mjs', 'owreset_test.mjs', 'doubles_test.mjs', 'progression_test.mjs',
	'mobile_test.mjs', 'crossregion_test.mjs', 'townmap_test.mjs', 'trainercard_test.mjs', 'movemechanics_test.mjs',
	'frontier_test.mjs', 'backwarp_test.mjs', 'warpfade_test.mjs', 'qolsweep_test.mjs', 'inputs_test.mjs', 'portals_test.mjs',
	'game_rules_test.mjs',   // (static, <1 s: every game in the switcher follows the house rules, Plans/NEW_GAME_RULES.md)
];
// a change here can reach any suite: run everything. An entry may carry
// `quick(changedLines)`: when EVERY changed line passes it (and there is at least
// one), the change cannot reach the shared boot path, so the file is selected by
// name like any other (plus the smoke set) instead of forcing FULL. No diff at all
// (an unreadable or untracked file) is always FULL.
// (main.js is not here: after the split it is ~950 lines of wiring, and its
// edits are matched by name like any other module's)
// (the gate's own files are not here: a quick run exercises them directly,
// and a helper like owsource.mjs selects the suites that import it)
// a whole <script src="/site/x.js"></script> tag (+ an optional trailing <!-- note -->): a shared site helper, not the game's boot
const SITE_HELPER_TAG = /^\s*<script\b[^>]*\bsrc=["']\/site\/[\w.-]+\.js["'][^>]*>\s*<\/script>\s*(<!--.*-->\s*)?$/i;
const commentOrBlank = l => /^\s*$/.test(l) || (/^\s*(\/\/|\/\*|\*)/.test(l) && !/\*\/\s*\S/.test(l));
export const CORE = [
	// the shared singletons every overworld module imports: only a comment edit is quick
	{ re: /^overworld\/ow_core\.js$/, quick: commentOrBlank },
	// the shared state object: its fields are documentation (main.js assigns them), so
	// adding/removing a `name: undefined,  // note` field is quick, and the field name selects
	{ re: /^overworld\/ow_state\.js$/, quick: l => commentOrBlank(l) || /^\s*[A-Za-z_$][\w$]*:\s*undefined,?\s*(\/\/.*)?$/.test(l) },
	// the overworld page: FULL only when its boot changes — a <script> tag that is not a
	// /site/ helper (main.js IS the game), an import map or a modulepreload. CSS, markup
	// and /site/ helper tags select by name + the overworld lane's smoke.
	{ re: /^overworld\/index\.html$/, quick: l => !/importmap|modulepreload/i.test(l) && (!/<\/?script\b/i.test(l) || SITE_HELPER_TAG.test(l)) },
	// dependencies: FULL when a version spec changes ("pkg": "^1.2.3"); a script line is quick
	{ re: /^package\.json$/, quick: l => !/"[@\w./-]+"\s*:\s*"[\^~<>=]*\s*\d/.test(l) },
	{ re: /^package-lock\.json$/ },
];
// the changed (+/-) lines of a unified diff, without the file headers
export const changedLines = diff => diff.split('\n').filter(l => /^[+-]/.test(l) && !/^(\+\+\+|---)( |$)/.test(l)).map(l => l.slice(1).replace(/\r$/, ''));
// is this changed core file one that forces FULL? (see CORE's `quick`)
export function forcesFull(entry, diff) {
	if (!entry.quick) return true;
	const lines = changedLines(diff || '');
	return !lines.length || !lines.every(entry.quick);
}
// PER-GAME LANES. Each game (or sub-game) owns a folder and a set of suites. A change
// under a lane's paths adds that lane's own smoke suites (on top of the global SMOKE and
// the by-name selection), so a game's core loop is always exercised by its own changes.
// `run-all.mjs --lane <name>` runs a whole lane. A new game appends one row: its paths,
// a suite-name pattern, and 1-3 cheap suites that boot it.
// (overworld is the default lane: suites no other lane claims)
export const LANES = [
	{ name: 'micatro', paths: /^micatro\//, suites: /^micatro_|^(designwiki|magepunknews)_micatro/, smoke: ['micatro_ui_test.mjs', 'micatro_server_test.mjs'] },
	{ name: 'micasurvivor', paths: /^micasurvivor\//, suites: /micasurvivor/, smoke: ['micasurvivor_boot_test.mjs'] },
	{ name: 'designwiki', paths: /^designwiki\//, suites: /^designwiki_/, smoke: [] },
	// Scoundrel (/scoundrel/, the web-native dungeon solitaire on Micatro's UI): the rules engine + the page in a browser
	{ name: 'scoundrel', paths: /^scoundrel\//, suites: /^scoundrel_|^designwiki_scoundrel/, smoke: ['scoundrel_engine_test.mjs', 'scoundrel_ui_test.mjs'] },
	// Pair of Pears (/pairofpears/, the memory card game on Micatro's UI): the rules engine + save, and the page in a browser
	{ name: 'pairofpears', paths: /^pairofpears\//, suites: /^pairofpears_|^designwiki_pairofpears/, smoke: ['pairofpears_engine_test.mjs', 'pairofpears_ui_test.mjs'] },
	// Rainbow Pets (/rainbowpets/, Daniel Espinoza's color-mixing card game; online through server/rpets_pvp.mjs)
	{ name: 'rainbowpets', paths: /^rainbowpets\/|^server\/rpets_pvp\.mjs$|^server\/rpcol\.mjs$|^server\/starpay\.mjs$/, suites: /^rainbowpets_|^designwiki_rainbowpets/, smoke: ['rainbowpets_rules_test.mjs', 'rainbowpets_ui_test.mjs'] },
	// Shadow Circuit (/shadowcircuit/, a solo run game: owner, 2026-12-09)
	{ name: 'shadowcircuit', paths: /^shadowcircuit\/|^site\/solorun\.|^server\/shadows\.mjs$|^poketactica\/js\/(engine\/|arenas\.js|figurine\.js|replay\.js)/, suites: /^shadowcircuit_|^designwiki_shadowcircuit/, smoke: ['shadowcircuit_engine_test.mjs', 'shadowcircuit_ui_test.mjs'] },
	// Deepvein (/deepvein/, a solo run game: owner, 2026-12-09)
	{ name: 'deepvein', paths: /^deepvein\/|^site\/solorun\.|^tools\/deepvein_sim/, suites: /^deepvein_|^designwiki_deepvein/, smoke: ['deepvein_engine_test.mjs', 'deepvein_ui_test.mjs'] },
	// Bubblebop (/bubblebop/, a poker puzzle run on Micatro's engine and drawn on Micatro's table: owner, 2026-12-11)
	{ name: 'bubblebop', paths: /^bubblebop\/|^site\/solorun\.|^micatro\/js\/engine\/|^micatro\/js\/ui\/|^micatro\/css\//, suites: /^bubblebop_|^designwiki_bubblebop/, smoke: ['bubblebop_engine_test.mjs', 'bubblebop_ui_test.mjs'] },
// Pokespire (/pokespire/, the owner's Pokemon deckbuilder roguelike: owner, 2026-12-12; the cards, the engine, the run, the campaigns and the page)
// The Sprite Lab (/spritelab/, owner only: the Sprite Completion Project's test bench) and its verdicts on the server
{ name: 'spritelab', paths: /^(spritelab|tools\/sprites)\//, suites: /^spritelab_/, smoke: ['spritelab_page_test.mjs', 'spritelab_server_test.mjs', 'spritelab_pack_test.mjs'] },
{ name: 'pokespire', paths: /^pokespire\/|^tools\/pokespire/, suites: /^pokespire_|^designwiki_pokespire/, smoke: ['pokespire_combat_test.mjs', 'pokespire_run_test.mjs', 'pokespire_ui_test.mjs'] },
	// Loaded (/loaded/, a solo run game: owner, 2026-12-09)
	{ name: 'loaded', paths: /^loaded\/|^site\/solorun\./, suites: /^loaded_|^designwiki_loaded/, smoke: ['loaded_engine_test.mjs', 'loaded_ui_test.mjs'] },
	// Stars earned on the account (server/starpay.mjs: owner, 2026-12-10): the payout service, the wallet's rules, the pages that ask it
	{ name: 'starpay', paths: /^server\/(starpay|stars)\.mjs$|^site\/(stars|solorun)\.js$|^marblefall\/js\/main\.js$/, suites: /^starpay_/, smoke: ['starpay_server_test.mjs'] },
	// Inkwell (/inkwell/, a solo run game: owner, 2026-12-09)
	{ name: 'inkwell', paths: /^inkwell\/|^site\/solorun\./, suites: /^inkwell_|^designwiki_inkwell/, smoke: ['inkwell_engine_test.mjs', 'inkwell_ui_test.mjs'] },
	// Marblefall (/marblefall/, a solo run game: owner, 2026-12-09)
	{ name: 'marblefall', paths: /^marblefall\//, suites: /^marblefall_|^designwiki_marblefall/, smoke: ['marblefall_engine_test.mjs', 'marblefall_ui_test.mjs'] },
	// Pocket Enhanced (/pocketenhanced/, the 2-4 player Pokémon TCG Pocket battle simulator): its rules engine, card
	// data and computer player, and the page in a browser
	{ name: 'pocketenhanced', paths: /^pocketenhanced\//, suites: /^pocketenhanced_/, smoke: ['pocketenhanced_engine_test.mjs', 'pocketenhanced_ui_test.mjs'] },
	// (Battlecards' engine has its own node suite, battlecards/tests/run-all.mjs, with its own CI job;
	// its pages are exercised by the suites that load battlecards/index.html, see selectSuites.)
	// Battlecards' controls (keyboard / controller / touch, controls sweep B3): its pages + /collection/
	{ name: 'battlecards', paths: /^(battlecards|collection)\//, suites: /^(bc_|padnav_|padboard_)/, smoke: ['bc_keyboard_match_test.mjs'] },
	// Poketactica (/poketactica/, the Disgaea x Pokémon tactics game; Plans/POKETACTICA_PLAN.md): its data, figurines, engine
	{ name: 'poketactica', paths: /^(poketactica|tools\/poketactica)\//, suites: /^poketactica_|^designwiki_poketactica/, smoke: ['poketactica_shapes_test.mjs', 'poketactica_figurine_test.mjs'] },
	// site/plat/ (the core the platformers share: Descent, Flatlands): fixed-point math, seeded streams, grid, tapes + exact resume
	{ name: 'plat', paths: /^site\/plat\//, suites: /^plat_/, smoke: ['plat_core_test.mjs'] },
	// Descent (/descent/, the cave platformer on site/plat/; Plans/DESCENT_PLAN.md): its controller, level generator, engine and page
	{ name: 'descent', paths: /^descent\/|^tools\/descent_|^server\/relay\/|^designwiki\/games\/descent/, suites: /^descent_|^designwiki_descent/, smoke: ['descent_engine_test.mjs', 'descent_page_test.mjs'] },
	// Flatlands (/flatlands/, the dig-and-build sandbox on site/plat/; Plans/FLATLANDS_PLAN.md): its world generator, controller, engine and page
	{ name: 'flatlands', paths: /^flatlands\/|^designwiki\/games\/flatlands/, suites: /^flatlands_|^designwiki_flatlands/, smoke: ['flatlands_engine_test.mjs', 'flatlands_page_test.mjs', 'flatlands_packui_test.mjs'] },
	// b333ps simulator (/b333ps/, the 3D delivery game on three.js and Rapier; Plans/B333PS_SIMULATOR_PLAN.md): stage 0 is its car and the test lot
	{ name: 'b333ps', paths: /^b333ps\/|^designwiki\/games\/b333ps|^tools\/b333ps_/, suites: /^b333ps_|^designwiki_b333ps/, smoke: ['b333ps_car_test.mjs', 'b333ps_lot_test.mjs'] },
	{ name: 'geekchess', paths: /^geekchess\//, suites: /^geekchess_|^designwiki_geekchess/, smoke: ['geekchess_engine_test.mjs', 'geekchess_page_test.mjs'] },   // (Geek Chess, Plans/GEEK_CHESS_PLAN.md)
	{ name: 'overworld', paths: /^overworld\//, suites: null, smoke: [] },   // null: every suite the other lanes don't claim; SMOKE is its smoke
];
export const laneOfSuite = s => (LANES.find(l => l.suites && l.suites.test(s)) || LANES.find(l => !l.suites)).name;
export const laneOfPath = f => (LANES.find(l => l.paths.test(f)) || {}).name || null;
// suites a PATH always selects, whatever its diff names. MicaSurvivor DLC D0a: the "base unchanged" golden runs
// (micasurvivor_dlc_base_unchanged_test.mjs) guard every base mode, so any micasurvivor/** change runs them, and so
// does a server change whose diff (its lines or its hunk headers) touches the MicaSurvivor / msurv actions. DLC D0b adds
// the same runs with the Expedition code force-loaded and the Expedition plumbing test.
export const BY_PATH = [
	{ re: /^(pocketenhanced|flatlands|descent|b333ps)\/|^site\/topbar\.js$|^site\/ui\/balatro\.css$/, suites: ['phone_screens_test.mjs'], why: 'these games on a phone: nothing overlaps' },
	{ re: /^micasurvivor\//, suites: ['micasurvivor_dlc_base_unchanged_test.mjs', 'micasurvivor_expedition_forceload_test.mjs', 'micasurvivor_expedition_plumbing_test.mjs'], why: 'MicaSurvivor changed: the DLC base-unchanged golden runs (also with the Expedition code loaded) and the Expedition plumbing' },
	// (DLC D2: the Expedition's own code, and the base files it hooks into, select its terrain and movement suites)
	{ re: /^micasurvivor\/js\/(expedition\/|world\/world\.js|entities\/player\.js|systems\/combat\.js|core\/pad\.js|ui\/hud\.js|ui\/watch-ui\.js|net\/coop\.js|mica\/replay\.js)/, suites: ['micasurvivor_expedition_terrain_test.mjs', 'micasurvivor_expedition_movement_test.mjs'], why: 'the Expedition code (or a base file it hooks into) changed: its terrain layers and movement verbs' },
	// (DLC D3: Expedition · Classic, and the base files it hooks into, select its suite)
	{ re: /^micasurvivor\/js\/(expedition\/|systems\/expedition\.js|systems\/spawner\.js|entities\/enemy\.js|game\.js|ui\/hud\.js|ui\/run-ui\.js|ui\/modes-ui\.js|ui\/watch-ui\.js|net\/coop\.js|mica\/replay\.js|mica\/spectate\.js)/, suites: ['micasurvivor_expedition_classic_test.mjs'], why: 'the Expedition code (or a base file it hooks into) changed: Expedition · Classic (zones, timeline, guardian, portal, shrine, victory, viewers)' },
	// (controls sweep B6: the overworld's input door, its menus' key router and the minigames' tap / key handlers
	// select the three ways to play it: keyboard alone, the controller, and touch)
	{ re: /^overworld\/(main|ow_input|ow_gamepad|ow_keybinds|ow_menukeys|ow_menus|ow_screens|ow_loop|ow_minigames|ow_gamecorner|ow_crystalslots|ow_roulette|unown_puzzle|contest_ui|ow_leaveguard|ow_saves|choice)\.js$|^overworld\/minigames\/|^site\/(input|gamepad|switcher)\.js$/, suites: ['ow_keyboard_scheme_test.mjs', 'ow_touch_controls_test.mjs', 'ow_gamepad_test.mjs', 'ow_save_prompt_test.mjs'], why: 'the overworld controls changed: keyboard, controller and touch play' },
	// (the region files the wild lists are made from are JSON, and no suite names them)
	{ re: /^tools\/wilds\//, suites: ['wild_lists_test.mjs'], why: 'the wild lists changed' },
	{ re: /^(server|functions)\//, diff: /micasurvivor|msurv/i, suites: ['micasurvivor_dlc_base_unchanged_test.mjs', 'micasurvivor_expedition_plumbing_test.mjs', 'micasurvivor_server_test.mjs'], why: 'the MicaSurvivor server actions changed: the DLC base-unchanged golden runs, the Expedition plumbing and the server actions' },
	// (the map kit is Python, and its tables and example maps are JSON: no suite names them, so their path selects the one that
	// checks them. A change to only the skill's .md or a picture is in IGNORE and selects nothing.)
	{ re: /^tools\/mapkit\/|^\.claude\/skills\/map-making\//, suites: ['map_kit_test.mjs'], why: 'the map kit changed: its tables, its example maps and the map-making skill' },
	// (what moves in the tilesets is Python too: the films of the source games, and the tables of the regions we draw)
	{ re: /^tools\/(tile_motion_|gen_tile_motion)/, suites: ['tile_motion_test.mjs', 'region_motion_test.mjs'], why: 'the films of the moving tiles changed' },
	{ re: /^tools\/mapkit\/(moving\.py$|sheets\/)|^tools\/\w+_tiles\/moving\.py$/, suites: ['region_motion_test.mjs'], why: 'what moves in the tilesets we draw ourselves changed' },
	// (the region kit reads places written as .txt, and its test compiles the examples in GUIDE.md: see SOURCE_TEXT)
	{ re: /^tools\/regionkit\/|^tools\/regions\//, suites: ['region_kit_test.mjs', 'region_engine_test.mjs'], why: 'the region kit or a region written with it changed' },
	// (a region's ground is JSON: atlas, plans, layouts, choke points)
	{ re: /^tools\/regions\/(flood\.mjs$|GALAR\/ground\/)/, suites: ['galar_ground_test.mjs'], why: 'the ground of Galar, or the flood that walks it, changed' },
	{ re: /^tools\/regions\/(flood\.mjs$|KALOS\/ground\/)/, suites: ['kalos_ground_test.mjs'], why: 'the ground of Kalos, or the flood that walks it, changed' },
	{ re: /^tools\/regions\/(flood\.mjs$|ALOLA\/ground\/)/, suites: ['alola_ground_test.mjs'], why: 'the ground of Alola, or the flood that walks it, changed' },
	{ re: /^(tools\/(regions\/(flood\.mjs$|RANSEI\/)|ransei_tiles\/feet_on\.json$)|Plans\/regions\/RANSEI\.md$)/, suites: ['ransei_ground_test.mjs'], why: 'the ground of Ransei, its plan, or the flood that walks it, changed' },
	{ re: /^(tools\/regions\/(flood\.mjs$|HISUI\/(ground\/|chokes\.json$))|Plans\/regions\/HISUI\.md$|overworld\/(ow_weather\.js|regions_extra\.json)$)/, suites: ['hisui_ground_test.mjs'], why: 'the ground of Hisui, or what it is checked against (its plan, its story, the flood that walks it, the weather words), changed' },
	// (its story is .txt and is compiled by the suite; the kit, the table's row and the research are what it is held against)
	{ re: /^tools\/regionkit\/.*\.mjs$|^tools\/regions\/KALOS\/|^overworld\/regions_extra\.json$|^Plans\/regions\/KALOS\.md$/, suites: ['kalos_story_test.mjs'], why: 'the story of Kalos, or the kit that compiles it, changed' },
	// (a script closed half way goes on from its note: every script of every region, and one per region in the game itself)
	{ re: /^overworld\/(events|scene_note|ow_scenekeep|ow_cutscenes|ow_story|ow_battleresume)\.js$/, suites: ['scene_note_test.mjs', 'scene_note_play_test.mjs'], why: 'how scripts run, or how a half-done one is kept, changed' },
	// (the table of the regions past Sinnoh is JSON: no suite's import names it)
	{ re: /^overworld\/regions_extra\.json$/, suites: ['region_kit_test.mjs', 'region_engine_test.mjs'], why: 'the table of the regions past Sinnoh changed' },
];
// never affects a suite
const IGNORE = [/\.(md|txt|png|jpg|jpeg|gif|webp|svg|ico|wav|mp3|ogg)$/i, /^Plans\//, /^wiki\//, /^\.github\//, /^docs?\//];
// ...but these text files are source: a region's places, and the guide whose examples the kit's test compiles
const SOURCE_TEXT = /^tools\/regions\/.*\.txt$|^tools\/regionkit\/.*\.(txt|md)$|^Plans\/regions\/KALOS\.md$/;
// identifiers too generic to select on
const STOP = new Set(['function', 'const', 'return', 'export', 'import', 'await', 'async', 'catch', 'finally', 'false', 'true', 'null', 'undefined',
	'this', 'else', 'while', 'break', 'continue', 'typeof', 'length', 'push', 'state', 'player', 'value', 'result', 'error', 'string', 'number',
	'object', 'items', 'index', 'count', 'name', 'type', 'data', 'list', 'keys', 'text', 'self', 'card', 'cards', 'test', 'tests', 'page',
	'window', 'document', 'console', 'localStorage', 'JSON', 'Math', 'Object', 'Array', 'String', 'Number', 'Promise', 'Date', 'Error',
	'addEventListener', 'removeEventListener', 'querySelector', 'querySelectorAll', 'getElementById', 'setTimeout', 'clearTimeout',
	'requestAnimationFrame', 'dispatchEvent', 'preventDefault', 'stopPropagation', 'getContext', 'createElement', 'appendChild', 'register']);

const git = (cmd) => execSync(`git ${cmd}`, { cwd: ROOT, encoding: 'utf8', maxBuffer: 256 * 2 ** 20 });

// the files a change touches: committed since the merge base with main, plus
// uncommitted and untracked source
export function changedFiles(base) {
	const out = new Set();
	const add = s => s.split('\n').map(x => x.trim().replace(/\\/g, '/')).filter(Boolean).forEach(f => out.add(f));
	let mb = null;
	try { mb = git(`merge-base HEAD ${base || 'origin/main'}`).trim(); } catch (e) {}
	if (mb) add(git(`diff --name-only ${mb} HEAD`));
	add(git('diff --name-only HEAD'));
	add(git('ls-files --others --exclude-standard -- "*.js" "*.mjs" "*.html" "*.css" "*.json"'));
	return { files: [...out], mb };
}
// the diff text for one file (committed + uncommitted), or '' for untracked
function diffOf(file, mb) {
	let d = '';
	try { if (mb) d += git(`diff -U0 ${mb} -- "${file}"`); } catch (e) {}
	try { d += git(`diff -U0 HEAD -- "${file}"`); } catch (e) {}
	if (!d && existsSync(join(ROOT, file))) {   // untracked: the whole file is the change
		try { d = readFileSync(join(ROOT, file), 'utf8').split('\n').map(l => '+' + l).join('\n'); } catch (e) {}
	}
	return d;
}
// a name specific enough to select on: camelCase, snake/kebab-case, or long
const specific = s => !STOP.has(s) && (/[a-z][A-Z]/.test(s) || /[_-]/.test(s) || s.length >= 8);
// names the change touches: defined or edited on changed (non-comment) lines,
// hunk contexts, quoted action/key strings on changed lines
export function tokensOf(diff, file) {
	const t = new Set();
	const bn = basename(file).replace(/\.(m?js|json|html|css)$/, '');
	if (specific(bn)) t.add(bn);
	const json = /\.json$/.test(file);
	for (const line of diff.split('\n')) {
		const hunk = line.match(/^@@[^@]*@@\s*(.*)$/);
		if (hunk) { if (!json) for (const m of hunk[1].matchAll(/(?:function\s+|const\s+|let\s+|class\s+|^\s*)([A-Za-z_$][\w$]{3,})\s*(?:\(|=)/g)) t.add(m[1]); continue; }
		if (!/^[+-]/.test(line) || /^(\+\+\+|---)/.test(line)) continue;
		let body = line.slice(1);
		if (/^\s*(\/\/|\*|\/\*)/.test(body)) continue;                // a comment line
		body = body.replace(/\s\/\/ .*$/, '');                        // a trailing comment
		for (const m of body.matchAll(/'(magepunk_[a-z0-9_]+)'/g)) t.add(m[1]);                                          // save keys
		if (json) continue;   // JSON: data, not code (cards.json is handled by id)
		if (/\.(html|css)$/.test(file)) for (const m of body.matchAll(/(?:[#.]|\b(?:id|class)=["'])([A-Za-z][\w-]{2,})/g)) t.add(m[1]);   // page ids/classes (#t-start, class="tbtn")
		for (const m of body.matchAll(/(?:function\s*\*?\s*|const\s+|let\s+|var\s+|class\s+)([A-Za-z_$][\w$]{3,})/g)) t.add(m[1]);
		for (const m of body.matchAll(/^\s*(?:async\s+)?([A-Za-z_$][\w$]{3,})\s*\([^)]*\)\s*\{/g)) t.add(m[1]);           // method shorthand
		for (const m of body.matchAll(/register\(\s*'([\w-]{4,})'/g)) t.add(m[1]);                                         // effect handlers
		for (const m of body.matchAll(/action === '([\w-]{4,})'/g)) t.add(m[1]);                                         // server actions
		for (const m of body.matchAll(/^\s*([A-Za-z_$][\w$]{3,}):\s*undefined\b/g)) t.add(m[1]);                          // a declared state field (ow_state.js)
	}
	for (const s of [...t]) if (!specific(s)) t.delete(s);
	return t;
}
// cards.json is ONE minified line: every edit "changes" every card. Compare the
// two versions card by card and name only the cards that actually differ.
export function changedCardIds(oldText, newText) {
	const byId = txt => { try { return new Map((JSON.parse(txt).cards || []).map(c => [c.id, JSON.stringify(c)])); } catch (e) { return new Map(); } };
	const a = byId(oldText), b = byId(newText), out = new Set();
	for (const [id, v] of b) if (a.get(id) !== v) out.add(id);
	for (const id of a.keys()) if (!b.has(id)) out.add(id);
	return out;
}

// -> { full: bool, why: string|null, suites: Map<file, reasons[]>, changed, battlecards: bool }
export function selectSuites({ base, files: filesIn, diffFor, contentFor, suiteFiles, suiteSource } = {}) {
	const { files, mb } = filesIn ? { files: filesIn, mb: null } : changedFiles(base);
	// (old, new) text of a file: for cards.json's per-card comparison
	const content = contentFor || ((f, which) => {
		try { return which === 'old' ? (mb ? git(`show ${mb}:${f}`) : '') : readFileSync(join(ROOT, f), 'utf8'); } catch (e) { return ''; }
	});
	const allSuites = suiteFiles || gateSuites(here);
	const src = suiteSource || (f => { try { return readFileSync(join(here, f), 'utf8'); } catch (e) { return ''; } });
	const getDiff = diffFor || (f => diffOf(f, mb));
	const suites = new Map(), broad = new Set();
	const pick = (f, why) => { if (!allSuites.includes(f)) return; if (!suites.has(f)) suites.set(f, []); if (!suites.get(f).includes(why)) suites.get(f).push(why); };
	const relevant = files.filter(f => (SOURCE_TEXT.test(f) || !IGNORE.some(r => r.test(f))) && !/^overworld\/data\//.test(f));
	const battlecards = relevant.some(f => /^(battlecards|server)\//.test(f));
	// a core file forces FULL unless its whole diff is one its CORE entry calls quick
	const quickCore = [];
	for (const f of relevant) {
		const entry = CORE.find(c => c.re.test(f));
		if (!entry) continue;
		if (forcesFull(entry, getDiff(f))) return { full: true, why: `core file changed: ${f}`, suites: new Map(allSuites.map(s => [s, ['full gate']])), changed: files, battlecards };
		quickCore.push(f);
	}
	const texts = new Map(allSuites.map(f => [f, src(f)]));
	for (const f of relevant) {
		const m = f.match(/^overworld\/tests\/([^/]+\.mjs)$/);
		if (m && allSuites.includes(m[1])) { pick(m[1], 'the suite itself changed'); continue; }
		if (m && m[1] === 'micatro_engine_test.mjs') {   // not a gate suite: the gate runs it as its parts (whose header it is)
			for (let i = 1; i <= PARTS; i++) pick(partSuiteName(i), 'micatro_engine_test.mjs changed');
			pick('micatro_engine_parts_test.mjs', 'micatro_engine_test.mjs changed');
			continue;
		}
		if (m) {   // a shared test helper: the suites that import it
			// a real import (static or dynamic), not a mention in a comment
			const name = m[1].replace(/\.mjs$/, '').replace(/[.*+?^${}()|[\]\\-]/g, '\\$&');
			const imp = new RegExp(`(from\\s*|import\\(\\s*)['"]\\./${name}(\\.mjs)?['"]`);
			for (const [s, t] of texts) if (imp.test(t)) pick(s, `imports ${m[1]}`);
			continue;
		}
		for (const r of BY_PATH) if (r.re.test(f) && (!r.diff || r.diff.test(getDiff(f)))) for (const s of r.suites) pick(s, r.why);
		// a Micatro node suite (or a helper/fixture of them) runs in the micatro_engine_<i>_test.mjs part(s) that own it
		if (/^micatro\/tests\//.test(f) && !/\.(md|txt)$/.test(f)) {
			const parts = partsOfTestFile(f);
			for (const i of parts || Array.from({ length: PARTS }, (_, j) => j + 1)) pick(partSuiteName(i), parts ? `runs ${basename(f)}` : `a Micatro test helper changed: ${basename(f)}`);
		}
		const toks = /(^|\/)cards\.json$/.test(f) ? changedCardIds(content(f, 'old'), content(f, 'new')) : tokensOf(getDiff(f), f);
		for (const tok of toks) {
			const re = new RegExp(`(^|[^\\w$-])${tok.replace(/[$]/g, '\\$')}([^\\w$-]|$)`);
			const hits = [...texts].filter(([, t]) => re.test(t)).map(([s]) => s);
			// a name a third of all suites mention (the login keys every suite
			// seeds, DOM plumbing) says nothing about WHICH suites care: the smoke
			// set covers it, and it is listed so the choice is visible
			if (hits.length > allSuites.length / 3) { broad.add(tok); continue; }
			for (const s of hits) pick(s, `${basename(f)}: ${tok}`);
		}
		// Battlecards pages are exercised by the suites that load them
		if (/^battlecards\//.test(f)) for (const [s, t] of texts) if (/battlecards\/index\.html/.test(t)) pick(s, 'loads Battlecards');
	}
	// each lane a change touches adds that lane's own smoke suites
	const lanes = [...new Set(relevant.map(laneOfPath).filter(Boolean))];
	for (const name of lanes) for (const s of LANES.find(l => l.name === name).smoke) pick(s, `${name} lane smoke`);
	for (const s of SMOKE) pick(s, 'smoke');
	return { full: false, why: null, suites, changed: files, battlecards, broad: [...broad], lanes, quickCore };
}

// `node overworld/tests/select-changed.mjs` prints the selection
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
	const r = selectSuites({ base: process.argv[2] });
	console.log(`changed: ${r.changed.length} file(s)`);
	if (r.full) console.log(`FULL gate: ${r.why}`);
	else if (r.quickCore.length) console.log(`(core file(s) with a quick-safe diff, selected by name: ${r.quickCore.join(', ')})`);
	else for (const [s, why] of r.suites) console.log(`  ${s}  <- ${why.slice(0, 3).join('; ')}${why.length > 3 ? ` (+${why.length - 3})` : ''}`);
	if (r.broad && r.broad.length) console.log(`  (too common to select on: ${r.broad.join(', ')})`);
	console.log(`${r.suites.size} suite(s)${r.battlecards ? ' + the battlecards suite' : ''}`);
}
