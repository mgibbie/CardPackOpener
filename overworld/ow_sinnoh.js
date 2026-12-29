// ow_sinnoh.js — the script specials SINNOH's source adds (src/sinnoh_specials.c, roamer.c in the Sinnoh source),
// and the scripted wild battles tools/stage_sinnoh.py carries through as one special each.
//
// runSinnohSpecial(name, set) is asked first by ow_story.js runSpecial for any `Sinnoh…` / `SnWild…` name. It
// returns 'wait' when it has started something the script must wait for, undefined when the name is not one it
// knows (runSpecial then answers as it does for any unknown special), and anything else when it is done.
import * as Story from './events.js';
import { battle, player, world } from './ow_core.js';
import { startScriptedWildBattle } from './ow_scaling.js';
import { npcById } from './ow_cutscenes.js';
import { S } from './ow_state.js';
import { saveParty } from './party.js';
import * as Dex from './pokedex.js';
import { safeLoad } from './safestore.js';
import { makeMove, statsFor } from './battle.js';
import { sinnohCellsNow } from './sinnoh_mapfix.js';
import { dailyOutbreak } from './sinnoh_outbreak.js';

const days = () => Story.getVar('VAR_DAYS') | 0;
const party = () => (S.party || []).filter(Boolean);
const box = () => { const b = safeLoad('magepunk_box_v1', []); return Array.isArray(b) ? b.filter(Boolean) : []; };
const pick = list => list[Math.floor(Math.random() * list.length)];
const nameOf = id => (battle.data?.species?.[id]?.name || id || '').toUpperCase();
const norm = s => String(s || '').toLowerCase().replace(/[^a-z0-9]/g, '');
// the source's 32-bit hash of the day (it picks "today's" guests, leaders and tables with it)
const mul32 = (a, b) => Math.imul(a >>> 0, b >>> 0) >>> 0;
const lcg = seed => (mul32(seed, 1103515245) + 12345) >>> 0;

// HONEY TREES: slather one, come back another day, and something is on it
const HONEY_MONS = ['wurmple', 'wurmple', 'silcoon', 'cascoon', 'burmy', 'combee', 'combee', 'aipom', 'aipom', 'heracross', 'burmy', 'combee'];
let honeyPick = null;
export function honeyTreeMon() {
	honeyPick = { species: Math.floor(Math.random() * 100) === 0 ? 'munchlax' : pick(HONEY_MONS), level: 5 + Math.floor(Math.random() * 11) };
	Story.setStrVarText(1, nameOf(honeyPick.species));
	return honeyPick;
}

// ROAMERS the story lets loose (MESPRIT from its lake, CRESSELIA from Fullmoon Island, the birds after the
// League): ow_features.js ROAMERS has them, each waiting on the flag this sets
export const roamerFlag = id => 'sinnoh_roamer_' + id;

const AMITY = ['pikachu', 'clefairy', 'psyduck', 'togepi', 'shroomish', 'skitty', 'torchic', 'pachirisu', 'drifloon', 'buneary', 'happiny', 'jigglypuff',
	'turtwig', 'grotle', 'torterra', 'chimchar', 'monferno', 'infernape', 'piplup', 'prinplup', 'empoleon'];
const TROPHY = ['pikachu', 'clefairy', 'jigglypuff', 'meowth', 'chansey', 'ditto', 'eevee', 'porygon', 'pichu', 'cleffa', 'igglybuff', 'azurill', 'plusle', 'minun', 'castform', 'wynaut'];
const MARSH = ['bibarel', 'quagsire', 'wooper', 'skorupi', 'carnivine', 'croagunk', 'yanma', 'tangela', 'gulpin', 'kecleon', 'shroomish', 'arbok', 'exeggcute', 'toxicroak', 'drapion', 'staravia', 'roselia', 'marill'];
// ROTOM and the five appliances in its room, in the source's order (0: itself), and the move each lends it
const ROTOM = ['rotom', 'rotom_heat', 'rotom_wash', 'rotom_frost', 'rotom_fan', 'rotom_mow'];
const ROTOM_MOVE = ['thundershock', 'overheat', 'hydropump', 'blizzard', 'airslash', 'leafstorm'];
const rotomForm = p => ROTOM.findIndex(id => norm(id) === norm(p.speciesId));
/** The first ROTOM of the party enters appliance `form` (0: comes back out). -> 0 no ROTOM, 2 it is that form already, 1 changed */
export function rotomAppliance(form) {
	const at = (S.party || []).findIndex(p => p && !p.egg && rotomForm(p) >= 0);
	if (at < 0) return 0;
	Story.setVar('VAR_0x8005', at);
	const mon = S.party[at], was = rotomForm(mon), sp = battle.data?.species?.[ROTOM[form]];
	if (was === form || !sp) return 2;
	const hurt = mon.maxHP - mon.curHP, abs = battle.data.abilities || {}, legal = abs[ROTOM[form]] || [];
	if (mon.ability && legal.length && !legal.includes(mon.ability)) mon.ability = legal[Math.min(Math.max((abs[mon.speciesId] || []).indexOf(mon.ability), 0), legal.length - 1)];
	mon.speciesId = ROTOM[form];
	mon.name = sp.name.toUpperCase(); mon.types = sp.types; mon.sprite = sp.sprite; mon.num = sp.num;
	mon.stats = statsFor(sp, mon.ivs || { hp: 15, atk: 15, def: 15, spa: 15, spd: 15, spe: 15 }, mon.level, mon);
	mon.maxHP = mon.stats.hp; mon.curHP = mon.curHP > 0 ? Math.max(1, mon.maxHP - hurt) : 0;
	// the appliance's own move takes the last one's place (THUNDER SHOCK once it is out)
	const moves = mon.moves || (mon.moves = []), id = ROTOM_MOVE[form];
	let slot = was ? moves.findIndex(mv => mv && mv.id === ROTOM_MOVE[was]) : -1;
	if (slot < 0 && form) slot = moves.length < 4 ? moves.length : 0;
	if (slot >= 0 && !moves.some(mv => mv && mv.id === id)) moves[slot] = makeMove(id, battle.data);
	saveParty(S.party);
	return 1;
}

// the RESTAURANT's nine couples; five of them dine on a given day, one to a table
const GFX = 'OBJ_EVENT_GFX_';
const COUPLES = [['SINNOH_ARTIST', 'SINNOH_BEAUTY'], ['SINNOH_RICH_BOY', 'SINNOH_LADY'], ['SINNOH_GENTLEMAN', 'SINNOH_SOCIALITE'],
	['SINNOH_COLLECTOR', 'SINNOH_AROMA_LADY'], ['SCHOOL_KID_M', 'SINNOH_POKEFAN_F'], ['EXPERT_M', 'SINNOH_LASS'], ['CAMERAMAN', 'REPORTER_F'],
	['SINNOH_RICH_BOY', 'SINNOH_BEAUTY'], ['SINNOH_SCIENTIST_M', 'SINNOH_BREEDER_F']];
export function restaurantTables() {
	const at = [];
	let seed = mul32(days() + 7, 2654435761);
	for (let i = 0; i < 5; i++) { seed = lcg(seed); let k = (seed >>> 16) % COUPLES.length; while (at.includes(k)) k = (k + 1) % COUPLES.length; at.push(k); }
	return at;
}
const FOSSILS = ['ITEM_SKULL_FOSSIL', 'ITEM_ARMOR_FOSSIL'];
const BG_LEADERS = ['ROARK', 'GARDENIA', 'WAKE', 'MAYLENE', 'FANTINA', 'CANDICE', 'BYRON', 'VOLKNER'].map(n => 'FLAG_SN_HIDE_BG_' + n);
const BG_OTHERS = ['CHERYL', 'RILEY', 'MARLEY', 'BUCK', 'MIRA'].map(n => 'FLAG_SN_HIDE_BG_' + n);
const BG_MET = ['FLAG_HIDE_FOREST_CHERYL', 'FLAG_SN_RECEIVED_RIOLU_EGG', 'FLAG_SN_MARLEY_ESCORTED', 'FLAG_SN_BG_BUCK_LEFT', 'FLAG_SN_MIRA_ESCORTED'];

// SINNOH's legendaries, each met by a script of its own. They are levelled like every other region's (ow_scaling.js), and one that
// fainted uncaught is back after the next HALL OF FAME (ow_progression.js returnFaintedLegendaries): FLAG_SN_DONE_<NAME> says it is over.
export const SINNOH_LEGENDS = ['arceus', 'azelf', 'uxie', 'darkrai', 'dialga', 'palkia', 'giratina', 'heatran', 'regice', 'regigigas', 'regirock', 'registeel', 'shaymin'];
// ...and the two that fly (roamers): a full roster has them too
export const SINNOH_ROSTER = [...SINNOH_LEGENDS, 'mesprit', 'cresselia'];
export const sinnohDoneFlag = species => 'FLAG_SN_DONE_' + species.toUpperCase();

export function runSinnohSpecial(name, set) {
	// --- the scripted wild battles (SnWild__<SPECIES>__<LEVEL>) and a honey tree's ---
	let m = /^SnWild__([A-Z0-9_]+)__(\d+)$/.exec(name);
	if (m) return startScriptedWildBattle(norm(m[1]), +m[2]) === 'wait' ? 'wait' : null;
	if (name === 'SnWildHoney') { const h = honeyPick || honeyTreeMon(); honeyPick = null; return startScriptedWildBattle(h.species, h.level) === 'wait' ? 'wait' : null; }
	m = /^SinnohAddRoamer__([A-Z0-9_]+)__(\d+)$/.exec(name);
	// (MESPRIT and CRESSELIA take flight before your eyes: seen. OAK only tells of the three birds.)
	if (m) { const id = norm(m[1]); Story.setFlag(roamerFlag(id)); if (id === 'mesprit' || id === 'cresselia') Dex.markSeen(id); return null; }
	// a picture in a book counts as seen (MANAPHY's, in the POKeMON MANSION: nowhere else in SINNOH, and OAK waits for all 210)
	m = /^SinnohSeen__([A-Z0-9_]+)$/.exec(name);
	if (m) { Dex.markSeen(norm(m[1])); return null; }
	// the carved doors ask for a type at the head of the party; the elder for three POKéMON caught
	m = /^SinnohLeadIs__([A-Z]+)$/.exec(name);
	if (m) { const lead = party()[0], sp = battle.data?.species?.[lead?.speciesId]; set(lead && !lead.egg && (sp?.types || lead.types || []).some(t => String(t).toUpperCase() === m[1]) ? 1 : 0); return null; }
	m = /^SinnohCaughtAll__([A-Z0-9_]+)$/.exec(name);
	if (m) { set(m[1].split('__').every(s => Dex.isCaught(norm(s))) ? 1 : 0); return null; }
	switch (name) {
		// a flag just set changes the ground here (ROUTE 224's path out to sea)
		case 'SinnohMapChanged': for (const [x, y, v] of sinnohCellsNow(world.current?.map?.id, world.flagSet)) world.setGridValue(x, y, v); return null;
		case 'SinnohHoneyTreeMon': honeyTreeMon(); return null;
		case 'SinnohHoneyReady': set(days() !== (Story.getVar('VAR_SN_HONEY_DAY') | 0) ? 1 : 0); return null;
		case 'SinnohHoneySlather': Story.setVar('VAR_SN_HONEY_DAY', days()); return null;
		case 'SinnohDayOfWeek': set(days() % 7); return null;
		case 'SinnohRestaurantVariant': set(days() % 3); return null;
		case 'SinnohMaidTarget': { const t = 5 + (mul32(days() + 3, 2654435761) >>> 28) % 5; set(t); Story.setStrVarText(1, String(t)); return null; }
		case 'SinnohBattlegroundMsgSet': Story.setVar('VAR_TEMP_4', (mul32(days() + 7, 2654435761) >>> 20) & 1); return null;
		case 'SinnohAddBattleTurns': { const v = (Story.getVar('VAR_0x8005') | 0) + (S.lastBattleTurns | 0); Story.setVar('VAR_0x8005', v); Story.setStrVarText(2, String(v)); return null; }
		case 'SinnohCountAllMons': set(party().length + box().length); return null;
		case 'SinnohPartyHasRotom': set(party().some(p => !p.egg && rotomForm(p) >= 0) ? 1 : 0); return null;
		case 'SinnohRotomAppliance': set(rotomAppliance(Story.getVar('VAR_0x8004') | 0)); return null;
		// (VAR_0x8004 names the species: Floaroma's SHAYMIN, the editor's POKéMON of the day)
		case 'SinnohPartyHasSpecies': { const want = norm(String(Story.getVar('VAR_0x8004')).replace(/^SPECIES_/, '')); set(party().some(p => !p.egg && norm(p.speciesId) === want) ? 1 : 0); return null; }
		case 'SinnohRestaurantSetup': restaurantTables().forEach((k, i) => COUPLES[k].forEach((who, j) => Story.setVar('VAR_OBJ_GFX_ID_' + (2 * i + j), GFX + who))); return null;
		case 'SinnohRestaurantCouple': set(restaurantTables()[(Story.getVar('VAR_0x8004') | 0) % 5]); return null;
		case 'SinnohDailyOutbreak': { const o = dailyOutbreak(); Story.setStrVarText(1, nameOf(o.species)); Story.setStrVarText(2, o.place); return null; }
		case 'SinnohGetObjectPos': {
			const n = npcById(Story.getVar('VAR_0x8004'));
			Story.setVar('VAR_0x8008', n ? n.tx : player.tx); Story.setVar('VAR_0x8009', n ? n.ty : player.ty); return null;
		}
		case 'SinnohLeadMonIsCute': { const lead = party().find(p => !p.egg && p.curHP > 0); set(lead && AMITY.includes(lead.speciesId) ? 1 : 0); return null; }
		case 'SinnohPartyMaxRibbons': set(Math.max(0, ...party().map(p => (p.ribbons || []).length | 0))); return null;
		case 'SinnohUnownFormsCount': set(Dex.unownCount()); return null;
		case 'SinnohSpaTreatment': { const lead = party()[0]; if (lead) { lead.friend = Math.min(255, (lead.friend ?? 70) + 30); saveParty(S.party); Story.setStrVarText(1, (lead.nickname || lead.name || '').toUpperCase()); } return null; }
		// (the script copies VAR_RESULT and gives that item: a var may hold an ITEM_ symbol, events.js itemId)
		case 'SinnohRandomFossil': Story.setVar('VAR_RESULT', pick(Story.getVar('VAR_0x8004') ? [...FOSSILS, 'ITEM_HELIX_FOSSIL', 'ITEM_DOME_FOSSIL', 'ITEM_OLD_AMBER', 'ITEM_ROOT_FOSSIL', 'ITEM_CLAW_FOSSIL'] : FOSSILS)); return null;
		case 'SinnohMarshBinoculars': Story.setStrVarText(1, nameOf(MARSH[(days() * 5 + Math.floor(Math.random() * 3)) % MARSH.length])); return null;
		case 'SinnohNewsPressPick': { const seen = Object.keys(battle.data?.species || {}).filter(id => Dex.isSeen && Dex.isSeen(id)); const id = seen.length ? seen[(days() * 7 + 3) % seen.length] : 'bidoof'; Story.setVar('VAR_0x8004', 'SPECIES_' + id.toUpperCase()); Story.setStrVarText(1, nameOf(id)); return null; }
		case 'SinnohTrophyGardenPick': {
			Story.setFlag('FLAG_DAILY_SN_TROPHY');
			const sp = TROPHY[(days() * 3 + 1) % TROPHY.length];   // (one a day, as the source's daily flag makes it)
			S.sinnohTrophyMon = sp; Story.setStrVarText(1, nameOf(sp)); return null;
		}
		case 'SinnohBattlegroundSelect': {
			// who is in the Battleground today: 3 of the 8 leaders, and one of the others you have met
			BG_MET.forEach((f, i) => { if (!Story.getFlag(f)) Story.setFlag(BG_OTHERS[i]); });
			let seed = mul32(days() + 1, 2654435761), picked = 0;
			for (let i = 0; i < 3; i++) { seed = lcg(seed); let k = (seed >>> 16) % BG_LEADERS.length; while (picked & (1 << k)) k = (k + 1) % BG_LEADERS.length; picked |= 1 << k; }
			BG_LEADERS.forEach((f, i) => { if (!(picked & (1 << i))) Story.setFlag(f); });
			const open = BG_OTHERS.map((f, i) => (Story.getFlag(f) ? -1 : i)).filter(i => i >= 0);
			if (open.length) { seed = lcg(seed); const keep = open[(seed >>> 16) % open.length]; BG_OTHERS.forEach((f, i) => { if (i !== keep) Story.setFlag(f); }); }
			return null;
		}
		// the opening's and the tutorial's (neither is played here: you arrive with a party)
		case 'SinnohLoadCounterpartMon': case 'SinnohStartCatchTutorial': return null;
		default: return undefined;
	}
}
