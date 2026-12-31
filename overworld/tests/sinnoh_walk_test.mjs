// sinnoh_walk_test.mjs — SINNOH played in order with real key presses, from the ferry to the Hall of Fame
// (Plans/SINNOH_PLAN.md stage 5; the walker itself is sinnoh_walk_lib.mjs).
//   LEG=<name>       only that leg, from the save the leg before it left in SAVES
//   FROM=<name>      from that leg on
//   SAVES=<dir>      keep the save at the end of every leg there (and read them for LEG / FROM)
//   LOG=1            say everything that is said and fought
//   FUNCS=<commit>   play on the overworld's code as it was there (the checks of a fix must then fail)
import fs from 'fs';
import path from 'path';
import { execFileSync } from 'child_process';
import { startGame, Walker, ROOT } from './sinnoh_walk_lib.mjs';

const PORT = +process.env.WALK_PORT || 9953, SAVES = process.env.SAVES || null, LOG = !!process.env.LOG, OFF = process.env.FUNCS;
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '\n      ' + String(typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1200) : '')); } return !!c; };
const S = n => 'MAP_SINNOH_' + n;

// A Champion of the other regions, at the level they come at, whose party can learn every field move
const mv = id => ({ id, name: id.toUpperCase(), pp: 20, maxPp: 20 });
const SPECIES = JSON.parse(fs.readFileSync(path.join(ROOT, 'overworld/data/species_battle.json'), 'utf8')), OWN = id => { const s = (SPECIES.species || SPECIES)[id]; return { sprite: s.sprite, num: s.num }; };   // each its own picture
const mon = (speciesId, level, moves) => ({ speciesId, name: speciesId.toUpperCase(), level, gender: 'M', friend: 70, types: ['Normal'], ivs: { hp: 15, atk: 15, def: 15, spa: 15, spd: 15, spe: 15 }, stats: { hp: 900, atk: 600, def: 600, spa: 600, spd: 600, spe: 600 }, maxHP: 900, curHP: 900, exp: 0, moves: moves.map(mv), ...OWN(speciesId) });
const PARTY = [mon('lapras', 255, ['surf', 'waterfall', 'icebeam', 'strength']), mon('rhyperior', 250, ['rockclimb', 'rocksmash', 'earthquake', 'cut'])];
// the badges each field move asks for in SINNOH (badges.js HM_GATE)
const MOVES = { rock: 1, cut: 2, surf: 5, boulder: 6, climb: 7, waterfall: 8 };

const LEGS = [];
const leg = (name, run) => LEGS.push({ name, run });

// ---------- the road ----------
leg('sandgem', async (w, at) => {
	A(at.map === S('SANDGEM_TOWN') && at.story === 8, 'off the ferry: SANDGEM TOWN, the story at the door of ROWAN\'s lab', at);
	await w.cannot('leave SANDGEM TOWN by the north before ROWAN has seen you', { map: S('ROUTE202') });
	await w.reach(9, { map: S('LITTLEROOT_TOWN_PROFESSOR_BIRCHS_LAB'), x: [6, 7], y: 10 }, 'ROWAN\'s lab: the starter');
	await w.reach(10, { map: S('SANDGEM_TOWN') }, 'out of the lab, ROWAN and TM54');
	await w.cannot('leave SANDGEM TOWN by the north before telling MOM', { map: S('ROUTE202') });
	await w.reach(11, { map: S('TWINLEAF_TOWN_MAIN_HOUSE_1F') }, 'home in TWINLEAF: MOM and the JOURNAL');
	await w.reach(12, { map: S('ROUTE202'), y: [0, 25] }, 'DAWN on ROUTE 202');
});
leg('jubilife', async w => {
	await w.reach(13, { map: S('JUBILIFE_CITY'), y: [0, 50] }, 'JUBILIFE CITY: LOOKER and the VS. RECORDER');
	await w.cannot('leave JUBILIFE for ROUTE 203 before BARRY', { map: S('ROUTE203') });
	await w.cannot('leave JUBILIFE for ROUTE 204 before the first badge', { map: S('ROUTE204') });
	await w.cannot('leave JUBILIFE for ROUTE 218', { map: S('CANALAVE_CITY') });
	await w.reach(14, { map: S('JUBILIFE_CITY_POKEMON_SCHOOL'), y: 9 }, 'BARRY at the TRAINERS\' SCHOOL');
});
leg('oreburgh', async w => {
	const J = S('JUBILIFE_CITY');
	await w.reach(15, { map: J, x: 42, y: 38 }, 'the President of the POKéTCH Company');
	await w.cannot('leave JUBILIFE for ROUTE 203 before the clowns are answered', { map: S('ROUTE203') });
	for (const n of [1, 2, 3]) await w.speak(J, 'EventScript_Clown' + n, 'clown ' + n + ', and his COUPON');
	await w.speak(J, 'EventScript_President', 'three COUPONS for the POKéNAV');
	await w.stands(16, 'the POKéNAV');
	await w.reach(17, { map: S('ROUTE203'), x: 12 }, 'BARRY on ROUTE 203');
	await w.cannot('go north from JUBILIFE before the first badge', { map: S('ROUTE204') });
	await w.cannot('challenge OREBURGH GYM before ROARK is back', { map: S('OREBURGH_CITY_GYM') });
	await w.speak(S('OREBURGH_MINE_B2F'), 'EventScript_Roark', 'ROARK at the bottom of the mine');
	await w.stands(18, 'ROARK goes back to his GYM');
	await w.badge(1, S('OREBURGH_CITY_GYM'), 'EventScript_Roark', 'ROARK');
	await w.stands(19, 'the COAL BADGE');
	await w.reload();
});
leg('windworks', async w => {
	await w.reach(20, { map: S('ROUTE204') }, 'TEAM GALACTIC at the north gate of JUBILIFE, beside DAWN');
	await w.reach(21, { map: S('ROUTE205_SOUTH'), y: [0, 60] }, 'the girl on ROUTE 205');
});
leg('meadow', async w => {
	await w.speak(S('VALLEY_WINDWORKS'), 'EventScript_DoorGrunt', 'the GRUNT at the door of the VALLEY WINDWORKS, who locks himself in');
	await w.cannot('enter the VALLEY WINDWORKS without the WORKS KEY', { map: S('VALLEY_WINDOWORKS_INDOOR') });
	await w.cannot('leave for ETERNA FOREST past the GRUNTS on the bridge', { map: S('ETERNA_FOREST') });
	await w.speak(S('FLOAROMA_MEADOW'), 'EventScript_Grunts', 'the GRUNTS in FLOAROMA MEADOW: the WORKS KEY');
	await w.to({ map: S('VALLEY_WINDOWORKS_INDOOR') });
	await w.speak(S('VALLEY_WINDOWORKS_INDOOR'), 'EventScript_Mars', 'MARS in the VALLEY WINDWORKS');
	await w.stands(22, 'the VALLEY WINDWORKS are free');
	await w.reload();
});
leg('eterna', async w => {
	await w.cannot('go round ETERNA FOREST without CUT', { map: S('ROUTE205_NORTH') }, { limit: m => m !== S('ETERNA_FOREST') });
	await w.reach(23, { map: S('ETERNA_FOREST'), y: [70, 78] }, 'CHERYL at the mouth of ETERNA FOREST');
	await w.reach(24, { map: S('ROUTE205_NORTH') }, 'through the forest beside CHERYL');
	await w.reach(26, { map: S('ETERNA_CITY'), x: 12, y: 18 }, 'BARRY in ETERNA CITY, then CYRUS and CYNTHIA at the statue');
	await w.cannot('enter the TEAM GALACTIC building before the second badge', { map: S('ETERNA_CITY_GALACTIC_BUILDING_1F') });
	await w.badge(2, S('ETERNA_CITY_GYM'), 'EventScript_Gardenia', 'GARDENIA');
	await w.stands(27, 'the FOREST BADGE');
	await w.reload();
});
leg('galactic', async w => {
	const top = S('ETERNA_CITY_GALACTIC_BUILDING_4F');
	A(!await w.ride(), 'no bike to ride yet');
	await w.cannot('take the CYCLING ROAD without a bike', { map: S('ROUTE206'), x: 14, y: 6 }, { limit: m => m !== S('OREBURGH_CITY') });
	await w.speak(top, 'EventScript_Jupiter', 'JUPITER at the top of the TEAM GALACTIC building');
	await w.stands(28, 'the building is empty');
	await w.speak(S('ETERNA_CITY_CYCLE_SHOP'), 'EventScript_Owner', 'the owner of the CYCLE SHOP, home again');
	A(await w.has('bicycle'), 'and his BICYCLE');
	await w.reload();
});
leg('hearthome', async w => {
	await w.to({ map: S('ETERNA_CITY') });
	A(await w.ride(), 'on the BICYCLE');
	await w.goes({ map: S('ROUTE206'), x: 14, y: 6 }, 'onto the CYCLING ROAD');
	await w.goes({ map: S('ROUTE207') }, 'down the CYCLING ROAD to ROUTE 207');
	await w.ride(false);
	await w.cannot('go back up the CYCLING ROAD on foot', { map: S('ROUTE206'), x: 12, y: [80, 95] }, { limit: m => [S('ROUTE206'), S('ROUTE206_SOUTH')].includes(m) });
	await w.goes({ map: S('ROUTE207'), x: 22, y: 17 }, 'DAWN on ROUTE 207');
	await w.goes({ map: S('MT_CORONET_1F_SOUTH') }, 'and on to MT. CORONET');
	A(await w.has('vsseeker') || await w.has('vs_seeker'), 'the VS. SEEKER is in the bag');
	await w.goes({ map: S('HEARTHOME_CITY') }, 'through MT. CORONET to HEARTHOME CITY');
	await w.cannot('enter HEARTHOME GYM before meeting FANTINA', { map: S('HEARTHOME_CITY_GYM') });
	await w.speak(S('LILYCOVE_CITY_CONTEST_LOBBY'), 'EventScript_SNFantina', 'FANTINA at the CONTEST HALL');
	await w.badge(3, S('HEARTHOME_CITY_GYM'), 'EventScript_Leader', 'FANTINA');
	await w.reload();
});
leg('veilstone', async w => {
	await w.goes({ map: S('ROUTE209') }, 'BARRY at the gate to ROUTE 209, and past him');
	await w.goes({ map: S('VEILSTONE_CITY') }, 'by SOLACEON TOWN to VEILSTONE CITY');
	await w.cannot('enter the HQ of TEAM GALACTIC', { map: S('GALACTIC_HQ_1F') });
	await w.cannot('pass the GRUNTS at the warehouse', { map: S('VEILSTONE_CITY_GALACTIC_WAREHOUSE') });
	await w.badge(4, S('VEILSTONE_CITY_GYM'), 'EventScript_Leader', 'MAYLENE');
	await w.speak(S('VEILSTONE_CITY'), 'EventScript_SNWHCP$', 'the GRUNTS at the warehouse, beside DAWN');
	await w.speak(S('VEILSTONE_CITY_GALACTIC_WAREHOUSE'), 'EventScript_SNLooker', 'LOOKER in the warehouse: FLY');
	A(await w.has('hmfly'), 'and the HM');
	await w.cannot('go through the warehouse into the HQ', { map: S('GALACTIC_HQ_B2F') });
	await w.cannot('enter the HQ of TEAM GALACTIC after MAYLENE', { map: S('GALACTIC_HQ_1F') });
	await w.reload();
});
leg('pastoria', async w => {
	await w.cannot('take ROUTE 210 past the PSYDUCK', { map: S('ROUTE210_NORTH') });   // (nor by the way round, MT. CORONET and CELESTIC TOWN: the WORKER on ROUTE 211 waits for WAKE)
	await w.goes({ map: S('PASTORIA_CITY') }, 'by the lakefront and the hotel to PASTORIA CITY');
	await w.goes({ map: S('PASTORIA_CITY'), x: 15, y: 28 }, 'BARRY before the GYM of PASTORIA');
	await w.badge(5, S('PASTORIA_CITY_GYM'), 'EventScript_Leader', 'WAKE');
	await w.speak(S('PASTORIA_CITY'), 'EventScript_SNWakeA', 'WAKE and BARRY outside the GYM');
	await w.speak(S('PASTORIA_CITY'), 'EventScript_SNBomb', 'the GRUNT with the bomb at the GREAT MARSH');
	await w.speak(S('ROUTE213'), 'EventScript_SNBomb$', 'the GRUNT again on ROUTE 213, with LOOKER behind');
	await w.speak(S('VALOR_LAKEFRONT'), 'EventScript_SNGrunt', 'the GRUNT caught at the lakefront');
	await w.speak(S('VALOR_LAKEFRONT'), 'EventScript_SNCynthia', 'CYNTHIA: the SECRETPOTION');
	await w.goes({ map: S('LAKE_VALOR_CAVERN') }, 'LAKE VALOR before the bomb: its cavern can be entered');   // (the region's own script leaves the door open)
	A(!await w.feet('find', 'EventScript_SNSaturn') && !await w.feet('find', 'EventScript_SNAZELF') && (await w.state()).story === 28, 'and nobody is there yet');
	await w.cannot('go to SUNYSHORE CITY', { map: S('SUNYSHORE_CITY') });
	await w.reload();
});
leg('celestic', async w => {
	await w.speak(S('ROUTE210_SOUTH'), 'EventScript_SNPsyduck', 'the PSYDUCK, cured');
	A(await w.has('oldcharm'), 'and CYNTHIA hands over the OLD CHARM');
	await w.goes({ map: S('CELESTIC_TOWN') }, 'by the fog to CELESTIC TOWN');
	await w.cannot('enter the ruins past the GRUNT', { map: S('CELESTIC_TOWN_RUINS') });
	await w.speak(S('CELESTIC_TOWN'), 'EventScript_SNCEL_GRUNT', 'the GRUNT with the bomb before the ruins');
	await w.speak(S('CELESTIC_TOWN_RUINS'), 'EventScript_SNCyrus', 'CYRUS in the ruins');
	await w.speak(S('CELESTIC_TOWN_RUINS'), 'EventScript_SNElder', 'the ELDER: SURF');
	await w.cannot('go down to LAKE ACUITY without ROCK CLIMB', { map: S('LAKE_ACUITY') });
	await w.reload();
});
leg('canalave', async w => {
	const C = S('CANALAVE_CITY');
	await w.goes({ map: S('JUBILIFE_CITY') }, 'back to JUBILIFE CITY');
	await w.goes({ map: C }, 'over the water of ROUTE 218 to CANALAVE CITY');
	await w.cannot('pass BARRY at the door of the GYM without the HM of STRENGTH', { map: S('CANALAVE_CITY_GYM') });
	await w.speak(C, 'EventScript_SailorEldritch', 'the boat to IRON ISLAND');
	await w.speak(S('IRON_ISLAND'), 'EventScript_SNRiley', 'RILEY: STRENGTH');
	A(await w.has('hmstrength'), 'and the HM');
	await w.speak(S('IRON_ISLAND'), 'EventScript_SailorBack', 'the boat back');
	await w.speak(C, 'EventScript_SNBarry$', 'BARRY at the door of the GYM');
	await w.badge(6, S('CANALAVE_CITY_GYM'), 'EventScript_Leader', 'BYRON');
	await w.goes({ map: C }, 'BARRY again, on the way out');
	await w.reach(31, { map: S('CANALAVE_CITY_LIBRARY_F3'), y: [3, 9] }, 'ROWAN in the library');
	await w.goes({ map: C }, 'and the ground shakes');
	await w.reload();
});
leg('lakes', async w => {
	await w.cannot('start with LAKE ACUITY: the rocks take the badge of SNOWPOINT', { map: S('LAKE_ACUITY') });
	await w.speak(S('LAKE_VALOR_CAVERN'), 'EventScript_SNSaturn', 'SATURN in the cavern of LAKE VALOR');
	await w.goes({ map: S('VALOR_LAKEFRONT') }, 'out of LAKE VALOR');
	await w.speak(S('LAKE_VERITY'), 'EventScript_SNVERITY_MARS', 'MARS at LAKE VERITY');
	await w.goes({ map: S('LAKE_VERITY'), x: [38, 39], y: 42 }, 'ROWAN at the shore of LAKE VERITY');
	await w.cannot('enter the HQ of TEAM GALACTIC without the key', { map: S('GALACTIC_HQ_1F') });
	await w.cannot('go to SUNYSHORE CITY before SPEAR PILLAR', { map: S('SUNYSHORE_CITY') });
	await w.stands(31, 'two lakes seen to');
	await w.reload();
});
leg('snowpoint', async w => {
	await w.goes({ map: S('ROUTE217') }, 'past CELESTIC TOWN and through MT. CORONET into the snow');
	await w.speak(S('ROUTE217'), 'none', 'the HM the hiker lost in the snow', { at: [10, 49] });
	A(await w.has('hmrockclimb'), 'and the HM');
	await w.goes({ map: S('ACUITY_LAKEFRONT'), x: 22, y: 53 }, 'BARRY before the rocks of LAKE ACUITY');
	await w.cannot('climb to LAKE ACUITY without the badge', { map: S('LAKE_ACUITY') });
	await w.cannot('reach CANDICE without her ice', { map: S('SNOWPOINT_CITY_GYM_1F'), x: 8, y: 3 });
	await w.ice();
	await w.badge(7, S('SNOWPOINT_CITY_GYM_1F'), 'EventScript_Leader', 'CANDICE');
	await w.goes({ map: S('SNOWPOINT_CITY') }, 'out of the gym');
	await w.cannot('enter SNOWPOINT TEMPLE', { map: S('SNOWPOINT_TEMPLE_1F') });
	await w.goes({ map: S('LAKE_ACUITY'), x: [6, 8], y: 46 }, 'JUPITER and BARRY at LAKE ACUITY');
	A(await w.flag('FLAG_SN_RECEIVED_GALACTIC_KEY'), 'and TEAM GALACTIC goes home');
	await w.cannot('enter the HQ of TEAM GALACTIC without the key', { map: S('GALACTIC_HQ_1F') });
	await w.reload();
});
leg('hq', async w => {
	await w.speak(S('VEILSTONE_CITY'), 'EventScript_SNKeyGrunt$', 'the GRUNT who lost the key');
	A(await w.has('galactickey'), 'and the GALACTIC KEY');
	// (the summit is open to anyone who can climb the rocks: too early, it is empty, and nothing moves on)
	await w.goes({ map: S('SPEAR_PILLAR') }, 'SPEAR PILLAR before the HQ');
	A(!await w.feet('find', 'EventScript_SNCyrus') && !await w.feet('find', 'SNSPGrunts') && (await w.state()).story < 32, 'and nobody is there while CYRUS is in the HQ');
	await w.speak(S('GALACTIC_HQ_HALL'), 'EventScript_SNSpeech$', 'the speech of CYRUS');
	await w.speak(S('GALACTIC_HQ_4F'), 'EventScript_SNCyrus', 'CYRUS');
	await w.stands(32, 'CYRUS gone to MT. CORONET');
	A(await w.has('masterball'), 'and the MASTER BALL');
	await w.speak(S('GALACTIC_HQ_CONTROL_ROOM'), 'EventScript_SNSaturn', 'SATURN and the machine');
	await w.cannot('go to SUNYSHORE CITY before SPEAR PILLAR', { map: S('SUNYSHORE_CITY') });
	await w.reload();
});
leg('spear', async w => {
	await w.speak(S('MT_CORONET_2F'), 'EventScript_SNLooker', 'LOOKER inside MT. CORONET');
	await w.goes({ map: S('SPEAR_PILLAR'), x: [13, 15], y: 44 }, 'over MT. CORONET, and the GRUNTS at the foot of SPEAR PILLAR');
	A(await w.flag('FLAG_SN_HIDE_SP_GRUNT1'), 'who had to be fought');
	await w.reload();
	await w.goes({ map: S('SPEAR_PILLAR'), x: 14, y: 20 }, 'MARS and JUPITER, beside BARRY');
	A(await w.flag('FLAG_SN_HIDE_SP_MARS'), 'who had to be fought too');
	await w.speak(S('SPEAR_PILLAR'), 'EventScript_SNCyrus', 'CYRUS on SPEAR PILLAR, and GIRATINA');
	await w.stands(33, 'the world is saved');
	await w.reload();
});
leg('sunyshore', async w => {
	await w.goes({ map: S('SUNYSHORE_CITY') }, 'the road to SUNYSHORE CITY is open');
	await w.goes({ map: S('SUNYSHORE_CITY_GYM') }, 'the gym of SUNYSHORE is open'); A(!(await w.feet('find', 'EventScript_Leader')), 'and its LEADER is not in');
	await w.cannot('leave for the LEAGUE without WATERFALL', { map: S('SINNOH_VICTORY_ROAD_1F') });
	await w.speak(S('SUNYSHORE_CITY'), 'EventScript_SNFlint', 'FLINT before the gym');
	await w.speak(S('SUNYSHORE_CITY_VISTA_LIGHTHOUSE'), 'EventScript_SNVolkner', 'VOLKNER in the VISTA LIGHTHOUSE');
	await w.beams();
	await w.badge(8, S('SUNYSHORE_CITY_GYM'), 'EventScript_Leader', 'VOLKNER');
	await w.goes({ map: S('SUNYSHORE_CITY') }, 'out of the gym: BARRY');
	A(await w.has('hmwaterfall'), 'and the HM WATERFALL');
	await w.reload();
});
leg('league', async w => {
	const N = S('POKEMON_LEAGUE_NORTH_POKEMON_CENTER_1F');
	await w.goes({ map: S('POKMON_LEAGUE') }, 'over the sea of ROUTE 223 to the foot of the LEAGUE');
	await w.goes({ map: N }, 'through VICTORY ROAD');
	await w.reload();
	await w.cannot('enter the LEAGUE past its guards', { map: S('POKEMON_LEAGUE_AARON_ROOM') });
	await w.speak(N, 'EventScript_DoorGuard', 'BARRY, and the guards count eight badges');
	A(await w.flag('trainer_beaten_SINNOH_MARIA_1') || await w.flag('trainer_beaten_SINNOH_MARIA_2') || await w.flag('trainer_beaten_SINNOH_MARIA_3'), 'BARRY has been fought');
	const rooms = [['AARON', 'Sidney'], ['BERTHA', 'Phoebe'], ['FLINT', 'Glacia'], ['LUCIAN', 'Drake']];
	for (const [i, [name, who]] of rooms.entries()) {
		const here = S('POKEMON_LEAGUE_' + name + '_ROOM'), next = S('POKEMON_LEAGUE_' + (rooms[i + 1]?.[0] || 'CHAMPION') + '_ROOM');
		await w.goes({ map: here }, 'the room of ' + name);
		await w.cannot('pass ' + name + ' unfought', { map: next });
		await w.speak(here, 'EventScript_' + who, name);
	}
	await w.to({ map: S('POKEMON_LEAGUE_CHAMPION_ROOM') }, { limit: m => /LEAGUE_(LUCIAN|CHAMPION|HALL)/.test(m) }); await w.settle(); const s = await w.state();
	A(await w.page.evaluate(async () => (await import('/overworld/badges.js')).isChampion('SINNOH')), 'CYNTHIA beaten: CHAMPION of SINNOH', { at: [s.map, s.x, s.y], said: w.says.slice(-6) });
	await w.reload();
});

// ---------- after the LEAGUE ----------
leg('battlezone', async w => {
	const met = async (f, what) => A(await w.flag(f), what, { flag: f, at: [w.at.map, w.at.x, w.at.y], said: w.says.slice(-3) });
	await w.goes({ map: S('SNOWPOINT_TEMPLE_B1F') }, 'SNOWPOINT TEMPLE: CANDICE lets a Champion in');
	await met('FLAG_SN_TEMPLE_OPEN', 'and she said so');
	await w.speak(S('SNOWPOINT_TEMPLE_B5F'), 'SNREGIGIGAS', 'REGIGIGAS at the bottom of the temple');
	await w.speak(S('SNOWPOINT_CITY'), 'EventScript_FerrySailor', 'the ship from SNOWPOINT CITY'); await w.state();
	A(w.at.map === S('FIGHT_AREA'), 'which lands at the FIGHT AREA', w.at);
	await w.speak(S('FIGHT_AREA'), 'EventScript_SNMulti$', 'BARRY, FLINT and VOLKNER in the FIGHT AREA');
	await met('FLAG_SN_FIGHT_MULTI_DONE', 'FLINT and VOLKNER beaten beside BARRY');
	A(w.battles.at(-1)?.double && /barry/i.test(w.battles.at(-1).partner || ''), 'two against two, BARRY on your side', w.battles.at(-1));
	await w.reload();
	await w.speak(S('SURVIVAL_AREA'), 'EventScript_SNBarry', 'BARRY in the SURVIVAL AREA');
	await w.speak(S('SURVIVAL_AREA'), 'EventScript_SNBuck', 'BUCK in the SURVIVAL AREA');
	await w.speak(S('ROUTE227'), 'EventScript_SNBuck', 'BUCK on ROUTE 227'); await met('FLAG_SN_R227_BUCK_DONE', 'who goes on ahead');
	await w.goes({ map: S('STARK_MOUNTAIN_ROOM1') }, 'STARK MOUNTAIN, past the GRUNTS at its door');
	await met('FLAG_SN_STARK_OUT_DONE', 'who stood there');
	await w.speak(S('STARK_MOUNTAIN_ROOM1'), 'SNCommanders$', 'MARS and JUPITER in its first room');
	await met('FLAG_SN_STARK_R1_DONE', 'both beaten');
	await w.reload();
	await w.goes({ map: S('STARK_MOUNTAIN_ROOM2_WEST'), y: [60, 72] }, 'BUCK comes along'); await met('FLAG_SN_STARK_BUCK_MET', 'as your partner');
	await w.goes({ map: S('STARK_MOUNTAIN_ROOM3') }, 'the bottom of the mountain');
	await w.speak(S('STARK_MOUNTAIN_ROOM3'), 'EventScript_SNCharon', 'CHARON before HEATRAN'); await met('FLAG_SN_STARK_R3_DONE', 'and LOOKER takes him away');
	await w.reload();
	await w.speak(S('STARK_MOUNTAIN'), 'SNFarewell$', 'outside again, between LOOKER and BUCK'); await met('FLAG_SN_STARK_FAREWELL', 'LOOKER says goodbye');
	await w.speak(S('STARK_MOUNTAIN_ROOM3'), 'SNHEATRAN', 'HEATRAN');
	await w.goes({ map: S('RESORT_AREA') }, 'down ROUTE 228 to the RESORT AREA');
	await w.reload();
});

// (the walk wins its battles; one that is needed afterwards is caught)
leg('islands', async w => {
	const C = S('CANALAVE_CITY'), H = S('CANALAVE_CITY_HOUSE3');
	await w.lead('rhyperior');
	await w.look(S('ROUTE228'), 13, 7, /slides back/, 'the carved door of ROUTE 228 moves aside for a ROCK type');
	await w.speak(S('ROCK_PEAK_RUINS'), 'SNREGIROCK', 'REGIROCK');
	await w.speak(S('FIGHT_AREA'), 'EventScript_PtNpc7', 'the ship back to SNOWPOINT CITY'); await w.state();
	A(w.at.map === S('SNOWPOINT_CITY'), 'which lands there', w.at);
	await w.reload(); await w.lead('lapras');
	await w.look(S('MT_CORONET_1F_NORTH_ROOM2'), 9, 1, /slides back/, 'the door in MT. CORONET moves aside for an ICE type');
	await w.speak(S('ICEBERG_RUINS'), 'SNREGICE', 'REGICE');
	await w.speak(H, 'EventScript_PtNpc1', "the sailor's boy, in a bad dream");
	A(!(await w.flag('FLAG_SN_ELDRITCH_SON_WOKE')), 'who does not wake', w.says.slice(-3));
	await w.speak(C, 'EventScript_SailorEldritch', 'his father sails to FULLMOON ISLAND', { settle: { pick: [['FULLMOON', 'FULLMOON']] } });
	await w.speak(S('FULLMOON_ISLAND_FOREST'), 'SNCRESSELIA', 'CRESSELIA');
	A(await w.has('lunarwing'), 'who leaves a LUNAR WING', w.says.slice(-3));
	await w.speak(S('FULLMOON_ISLAND'), 'EventScript_PtNpc1', 'the boat back');
	await w.speak(H, 'EventScript_PtNpc1', 'the LUNAR WING glows');
	A(await w.flag('FLAG_SN_ELDRITCH_SON_WOKE'), 'and the boy wakes', w.says.slice(-3));
	await w.speak(C, 'EventScript_SailorEldritch', 'on to NEWMOON ISLAND', { settle: { pick: [['NEWMOON', 'NEWMOON']] } });
	await w.speak(S('NEWMOON_ISLAND_FOREST'), 'SNDARKRAI', 'DARKRAI');
	await w.speak(S('NEWMOON_ISLAND'), 'EventScript_PtNpc1', 'the boat back');
	await w.speak(C, 'EventScript_SailorEldritch', 'and to IRON ISLAND', { settle: { pick: [['IRON', 'IRON']] } });
	await w.speak(S('IRON_RUINS'), 'SNREGISTEEL', 'REGISTEEL');
	await w.speak(S('IRON_ISLAND'), 'EventScript_SailorBack', 'the boat back');
	A(['regirock', 'regice', 'darkrai', 'registeel'].every(s => w.battles.some(b => b.foes[0][0] === s && b.foes[0][1] === b.lead)), "each at the level of the party's best", w.battles.filter(b => !b.trainer).map(b => b.foes[0]));
	await w.reload();
});
leg('legends', async w => {
	const met = async (map, who, id) => { const n = w.battles.length; await w.speak(map, who, id.toUpperCase()); A(w.battles.slice(n).some(b => b.foes[0][0] === id && b.foes[0][1] === b.lead), "…at the level of the party's best", w.battles.slice(n)); };
	await w.speak(S('LAKE_VERITY_CAVERN'), 'SNMESPRIT', 'MESPRIT, who takes flight'); A(await w.flag('FLAG_SN_DONE_MESPRIT'), 'and roams');
	// PROF. ROWAN's key, for a ROTOM
	await w.look(S('OLD_CHATEAU_2F'), 11, 1, null, 'the television of the OLD CHATEAU');
	A(w.battles.at(-1)?.foes[0][0] === 'rotom', 'has a ROTOM in it', w.battles.at(-1));
	await w.catches('rotom');
	await w.speak(S('LITTLEROOT_TOWN_PROFESSOR_BIRCHS_LAB'), 'EventScript_Rowan', 'PROF. ROWAN sees it'); A(await w.has('rotomkey'), 'and gives you his key', w.says.slice(-3));
	await w.look(S('ETERNA_CITY_GALACTIC_BUILDING_1F'), 7, 1, /slid open/, 'the blank wall in ETERNA opens');
	await w.goes({ map: S('ETERNA_CITY_GALACTIC_BUILDING_ROTOMS_ROOM') }, "ROTOM's room");
	await w.reload();
	// the three lakes, and the tower of ROUTE 209
	await met(S('LAKE_ACUITY_CAVERN'), 'SNUXIE', 'uxie');
	await met(S('LAKE_VALOR_CAVERN'), 'SNAZELF', 'azelf');
	if (!(await w.has('oddkeystone'))) await w.speak(S('ROUTE208'), 'EventScript_PtNpc1$', 'a man on ROUTE 208 gives away an ODD KEYSTONE');
	await w.look(S('ROUTE209'), 58, 48, null, 'the HALLOWED TOWER takes the keystone');
	A(w.battles.at(-1)?.foes[0][0] === 'spiritomb', 'and SPIRITOMB comes out', w.battles.at(-1));
	await w.reload();
	// the dragons
	await met(S('TURNBACK_CAVE_GIRATINA_ROOM'), 'SNGIRATINA', 'giratina'); await w.catches('giratina');
	await w.speak(S('TURNBACK_CAVE_GIRATINA_ROOM'), 'SNOrb', 'what it kept'); A(await w.has('griseousorb'), 'the GRISEOUS ORB', w.says.slice(-3));
	await w.look(S('MT_CORONET_4F_ROOM1'), 57, 3, null, 'the ADAMANT ORB'); A(await w.has('adamantorb'), 'picked up');
	await w.look(S('MT_CORONET_4F_ROOM1'), 61, 3, null, 'the LUSTROUS ORB'); A(await w.has('lustrousorb'), 'picked up');
	await met(S('SPEAR_PILLAR'), 'SNDIALGA', 'dialga'); await w.catches('dialga');
	await met(S('SPEAR_PILLAR'), 'SNPALKIA', 'palkia'); await w.catches('palkia');
	await w.reload();
	await w.speak(S('CELESTIC_TOWN_RUINS'), 'SNElder', "CELESTIC TOWN's elder"); A(await w.has('azureflute'), 'the AZURE FLUTE', w.says.slice(-3));
	await w.look(S('SPEAR_PILLAR'), 14, 4, /stair of light/i, 'played at the top of SPEAR PILLAR', { pick: [['PLAY', 0]] });
	await met(S('HALL_OF_ORIGIN'), 'ARCEUS', 'arceus');
	// past the LEAGUE
	// PROF. OAK comes to SINNOH for whoever has seen all 210 (this walk met a few dozen; the last one is in a book)
	const seen = () => w.page.evaluate(async () => (await import('/overworld/sinnoh_dex.js')).sinnohDexCounts(window.__ow.battle.data.species).seen);
	await w.page.evaluate(async () => { const { SINNOH_DEX } = await import('/overworld/sinnoh_dex.js'), sp = window.__ow.battle.data.species; for (const i in sp) if (SINNOH_DEX.has(sp[i].num) && !['manaphy', 'mesprit'].includes(i)) window.__ow.Dex.markSeen(i); });
	await w.look(S('POKEMON_MANSION_OFFICE'), 9, 6, /MANAPHY/, "Mr. BACKLOT's book shows MANAPHY"); A(await seen() === 210, 'all 210 seen', await seen());
	await w.speak(S('LITTLEROOT_TOWN_PROFESSOR_BIRCHS_LAB'), 'EventScript_Rowan', 'PROF. ROWAN hears of it'); A(await w.flag('sinnoh_national_dex') && await w.flag('sinnoh_roamer_zapdos'), 'PROF. OAK brings the National Dex, and word of three birds', w.says.slice(-6));
	await w.speak(S('ROUTE224'), 'EventScript_SNOak', 'PROF. OAK at the end of ROUTE 224');
	await met(S('FLOWER_PARADISE'), 'EventScript_Shaymin', 'shaymin');
	await w.reload();
});

// ---------- run ----------
const only = process.env.LEG, from = process.env.FROM || only;
const first = from ? LEGS.findIndex(l => l.name === from) : 0;
if (first < 0) throw new Error('no such leg: ' + from);
const file = n => path.join(SAVES, n + '.json');
const saved = first > 0 ? JSON.parse(fs.readFileSync(file(LEGS[first - 1].name), 'utf8')) : null;
const then = f => { try { return execFileSync('git', ['show', `${OFF}:${f}`], { cwd: ROOT, maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'ignore'] }); } catch { return null; } };
const t0 = Date.now(), g = await startGame({
	serve: OFF ? u => (/^\/overworld\/[\w-]+\.(js|json)$/.test(u) ? then(u.slice(1)) : null) : null,
	port: PORT, party: PARTY, at: { map: 'SinnohSandgemTown', x: 12, y: 11 }, saved, shots: process.env.SHOTS ? path.resolve(process.env.SHOTS) : null,
	badges: ['KANTO', 'JOHTO', 'HOENN', 'JOHKANTO'],
	story: { flags: { intro_started: true, intro_greeted: true, intro_done: true, story_seeded: true, newgame_flags_seeded: true, rival_tier0_done: true, grand_champion: true }, vars: {} },
	bag: Object.fromEntries([1, 2, 3, 4, 5, 6, 7, 8].map(i => ['hm' + i, 1])),
});
class Story extends Walker {
	/** Walk to a goal; the story must stand at `n` when it is over. */
	async reach(n, goal, what, opts = {}) {
		const r = await this.to(goal, { until: s => s.story >= n, ...opts }), s = await this.state();
		return A(s.story === n, `${what} (story ${n})`, { why: r.why, at: s && { map: s.map, x: s.x, y: s.y, story: s.story }, said: r.said.slice(-3), shut: [...this.shut.keys()].slice(0, 12) });
	}
	/** Every way there is shut: tried, and turned back. */
	async cannot(what, goal, opts = {}) {
		const r = await this.to(goal, opts);
		return A(!r.ok && r.why === 'no way', 'cannot ' + what, { at: r.at && [r.at.map, r.at.x, r.at.y], why: r.why, said: r.said.slice(-2) });
	}
	/** Walk to a goal, whatever it costs on the way. */
	async goes(goal, what, opts = {}) { const r = await this.to(goal, opts); return A(r.ok, what, { why: r.why, at: r.at && [r.at.map, r.at.x, r.at.y], said: r.said.slice(-3), shut: [...this.shut.keys()].slice(0, 12) }); }
	/** Press Z at something that is no one: a sign, a wall, an item. `said`: what it must say. */
	async look(map, x, y, said, what, settle = {}) { const n = this.says.length, r = await this.talk(map, 'no one at all', { at: [x, y], settle }), t = this.says.slice(n).join(' '); return A(r.ok && (!said || said.test(t)), what, { why: r.why, said: t.slice(-300), at: this.at && [this.at.map, this.at.x, this.at.y] }); }
	async lead(id) { await this.page.evaluate(id => { const p = window.__ow.party, i = p.findIndex(m => m.speciesId === id); if (i > 0) p.unshift(p.splice(i, 1)[0]); }, id); }
	/** As if the one just met had been caught. */
	async catches(id) { await this.page.evaluate(id => { const g = window.__ow; g.Dex.markCaught(id); if (g.party.length < 6) g.party.push({ ...structuredClone(g.party.at(-1)), speciesId: id, name: id.toUpperCase(), types: g.battle.data.species[id].types, sprite: g.battle.data.species[id].sprite, num: g.battle.data.species[id].num, level: 60 }); }, id); }
	async flag(f) { return this.page.evaluate(async f => (await import('/overworld/events.js')).getFlag(f), f); }
	async has(item) { return this.page.evaluate(async i => (await import('/overworld/bag.js')).count(i) > 0, item); }
	async stands(n, what) { const s = await this.state(); return A(s.story === n, `${what} (story ${n})`, { map: s.map, x: s.x, y: s.y, story: s.story, said: this.says.slice(-3) }); }
	/** SNOWPOINT GYM: three rooms of ice, each one path that touches every square once and ends under the next stair. */
	async ice() {
		const map = S('SNOWPOINT_CITY_GYM_1F'), DIR = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
		for (const [from, top] of [[20, 17], [15, 12], [10, 6]]) {
			const r = await this.to({ map, x: 8, y: from }); if (!r.ok) return A(false, 'the ice of SNOWPOINT GYM', [from, r.why]);
			const cells = (await this.feet('snap')).rows, room = new Set(), flood = [[8, from - 1]], been = new Set(), way = [];
			while (flood.length) { const [x, y] = flood.pop(), k = x + ',' + y; if (room.has(k) || cells[y]?.[x]?.[1] !== 0x26 || y < top) continue; room.add(k); for (const [dx, dy] of Object.values(DIR)) flood.push([x + dx, y + dy]); }
			const next = (x, y) => Object.entries(DIR).map(([d, [dx, dy]]) => ({ d, x: x + dx, y: y + dy })).filter(n => room.has(n.x + ',' + n.y) && !been.has(n.x + ',' + n.y));
			const step = s => {
				been.add(s.x + ',' + s.y); way.push(s);
				if (been.size === room.size && s.x === 8 && s.y === top) return true;
				for (const n of next(s.x, s.y).sort((p, q) => next(p.x, p.y).length - next(q.x, q.y).length)) if (step(n)) return true;
				been.delete(s.x + ',' + s.y); way.pop(); return false;
			};
			if (!step({ d: 'up', x: 8, y: from - 1 })) return A(false, 'the ice of SNOWPOINT GYM', 'no path in the room at ' + from);
			for (let i = 0; i < way.length;) { const g = await this.feet('go', way.slice(i)); this.note(g.log); this.stats.steps += g.took; await this.settle(); if (!g.took && g.stop !== 'busy') return A(false, 'the ice of SNOWPOINT GYM', g); i += g.took; }
			this.snaps.delete(map); await this.state();
		}
		const r = await this.to({ map, x: 8, y: 3 });
		return A(r.ok, 'the ice of SNOWPOINT GYM: every square once, and up its three stairs', [r.why, this.at.x, this.at.y]);
	}
	/** SUNYSHORE GYM: its beams, turned by the four plates in the floor, until the way to VOLKNER is open. */
	async beams() {
		const map = S('SUNYSHORE_CITY_GYM'), PLATES = [[0, 15], [4, 12], [3, 9], [8, 9]], tried = new Set(), pressed = []; let last = -1;
		await this.to({ map });
		for (let i = 0; i < 12; i++) {
			const r = await this.to({ map, x: [4, 5], y: 3 }, { limit: m => m === map }); if (r.ok) return A(pressed.length > 0, 'the beams of SUNYSHORE GYM, by the plates in its floor', pressed);
			const now = await this.page.evaluate(async () => +(await import('/overworld/events.js')).getFlag('FLAG_SINNOH_MAUVILLE_GYM_BARRIERS_STATE'));
			let went = false;
			for (const [n, [x, y]] of PLATES.map((p, n) => [n, p]).filter(([n]) => n !== last).sort((a, b) => tried.has(now + ':' + a[0]) - tried.has(now + ':' + b[0]))) {
				const q = await this.to({ map, x, y }, { limit: m => m === map }); await this.settle();
				if (!q.ok) continue;
				tried.add(now + ':' + n); last = n; pressed.push(n + 1); went = true; this.snaps.delete(map); for (const k of this.shut.keys()) if (k.startsWith(map + ':')) this.shut.delete(k);
				break;
			}
			if (!went) break;
		}
		return A(false, 'the beams of SUNYSHORE GYM, by the plates in its floor', { pressed, at: [this.at.x, this.at.y] });
	}
	/** Beat a Gym Leader: the badge is counted, and the way out is open. */
	async badge(n, gym, who, name, opts = {}) {
		const r = await this.talk(gym, who, opts), s = await this.state();
		return A(r.ok && s.badges === n, `${name} beaten: badge ${n}`, { why: r.why, badges: s.badges, at: [s.map, s.x, s.y], said: this.says.slice(-3) });
	}
	/** Saved, closed and opened again: the same place, the same story. */
	async reload() { const r = await this.again(); return A(r.same, `closed and opened again at story ${r.was.story}: nothing lost`, { was: [r.was.map, r.was.x, r.was.y, r.was.story, r.was.badges], now: [r.now.map, r.now.x, r.now.y, r.now.story, r.now.badges] }); }
	async speak(map, who, what, opts) { const r = await this.talk(map, who, opts); A(r.ok, what, { why: r.why, at: this.at && [this.at.map, this.at.x, this.at.y] }); return r; }
}
const w = new Story(g, { log: LOG ? console.log : () => { }, moves: MOVES });
try {
	for (const l of LEGS.slice(first, only ? first + 1 : undefined)) {
		const t = Date.now(), n = w.stats.steps; console.log('--- ' + l.name);
		await w.settle(); await l.run(w, await w.state());
		console.log(`    ${((Date.now() - t) / 1000).toFixed(0)} s, ${w.stats.steps - n} steps, story ${w.at.story}, ${w.at.badges} badges, ${w.at.map} ${w.at.x},${w.at.y}`);
		if (SAVES) { fs.mkdirSync(SAVES, { recursive: true }); fs.writeFileSync(file(l.name), JSON.stringify(await g.save())); }
		if (fail && !OFF) break;
	}
	const odd = w.says.filter(t => /GARY|RIVAL|PLAYER[?]{2}|[?]{4}|[{]|undefined|null/.test(t));
	A(!odd.length, 'the rival is BARRY, and nothing said has a hole in it', [...new Set(odd)].slice(0, 6));
	const stock = w.battles.filter(b => b.trainer && b.name === 'Trainer' && b.foes.map(f => f[0]).join() === 'spearow,rattata');
	A(!stock.length, 'no trainer met has the stock team of someone whose script is missing', stock.slice(0, 5).map(b => [b.map, b.foes]));
	const far = w.battles.filter(b => b.trainer).flatMap(b => b.foes.filter(([, l]) => !(l >= b.lead - 12 && l <= b.lead + 5)).map(f => [b.name, f, b.lead, b.map]));
	A(!far.length && (first || only || w.battles.length > 100), `the ${w.battles.filter(b => b.trainer).length} trainers met are at the level of the party's best (12 below to 5 above)`, far.slice(0, 8));
	A(!g.page.errors.length, 'nothing threw', g.page.errors.slice(0, 5));
} catch (e) { A(false, 'the walk went to its end', e.stack); await w.shot('stopped').catch(() => { }); } finally { await g.close(); }
console.log(`${pass} passed, ${fail} failed  (${((Date.now() - t0) / 1000).toFixed(0)} s)`);
process.exit(fail ? 1 : 0);
