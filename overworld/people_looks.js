// people_looks.js — what each person (or POKéMON, or thing) standing on a map looks like, where its own graphics id is not
// enough. Everybody here used to draw as the same man (or, a trainer, the same cooltrainer): seventy kinds of people, from
// MAXIE and ARCHIE to eight of JOHTO's gym leaders. Pure data: trainers.js and npcs.js both ask lookId() what somebody
// looks like, then where the picture is. people_looks_test walks every map and fails if anybody falls back to the man.
import * as Daycare from './daycare.js';

const G = 'OBJ_EVENT_GFX_';
// a graphics id -> its picture in people_extra/, which ships with the site (tools/import_people_faces.py draws them)
const EXTRA = {
	ROXANNE: 'roxanne', BRAWLY: 'brawly', WATTSON: 'wattson', FLANNERY: 'flannery', NORMAN: 'norman', WINONA: 'winona',
	TATE: 'tate', LIZA: 'liza', JUAN: 'juan', WALLACE: 'wallace', STEVEN: 'steven',
	SINNOH_DAWN: 'sinnoh_dawn', SINNOH_LUCAS: 'sinnoh_lucas', SINNOH_RILEY: 'sinnoh_riley',
	MAXIE: 'maxie', ARCHIE: 'archie', WALLY: 'wally', SIDNEY: 'sidney', PHOEBE: 'phoebe', GLACIA: 'glacia', DRAKE: 'drake',
	RIVAL_BRENDAN_NORMAL: 'rival_brendan', RIVAL_MAY_NORMAL: 'rival_may', BRANDON: 'brain_pyramid',
	ARTIST: 'artist', DEVON_EMPLOYEE: 'devon_employee', REPORTER_M: 'reporter_m',
	HOT_SPRINGS_OLD_WOMAN: 'hot_springs_old_woman', ROOFTOP_SALE_WOMAN: 'rooftop_sale_woman',
	FALKNER: 'falkner', BUGSY: 'bugsy', WHITNEY: 'whitney', MORTY: 'morty', CHUCK: 'chuck', PRYCE: 'pryce', CLAIR: 'clair',
	WILL: 'will', KAREN: 'karen', RIVAL: 'silver', OLIVINE_RIVAL: 'silver', CHRIS: 'chris', EUSINE: 'eusine',
	JANINE: 'janine', JANINE_IMPERSONATOR: 'janine',
	// her gym's four trainers are dressed as her
	FUCHSIA_GYM_1: 'janine', FUCHSIA_GYM_2: 'janine', FUCHSIA_GYM_3: 'janine', FUCHSIA_GYM_4: 'janine',
	SAGE: 'sage', ELDER: 'elder', KIMONO_GIRL: 'kimono_girl',
	NIDORAN_F: 'nidoran_f', NIDORAN_M: 'nidoran_m',
};
export const extraArt = graphicsId => EXTRA[(graphicsId || '').replace(G, '')] || null;
export const EXTRA_ART = Object.keys(EXTRA).map(k => G + k);

// a thing, not a person: one still picture from fx/, [file, its width and height]
export const THINGS = {
	[G + 'RUBY']: ['fx/ruby.png', 16], [G + 'SAPPHIRE']: ['fx/sapphire.png', 16],
	[G + 'DEOXYS_TRIANGLE']: ['fx/birth_island_stone.png', 32],
};

// Crystal has a handful of POKéMON pictures and uses the nearest one for the rest: what stands there is what its script says
const BY_SCRIPT = {
	IlexForestFarfetchdScript: 'FARFETCHD', CharcoalKilnFarfetchd: 'FARFETCHD', VioletNicknameSpeechHouseBirdScript: 'PIDGEY',
	OlivineLighthouseAmphy: 'AMPHAROS', CopycatsHouse1FBlisseyScript: 'BLISSEY', BlackthornDragonSpeechHouseDratiniScript: 'DRATINI',
	CeladonMansion1FMeowth: 'MEOWTH', RadioTowerMeowth: 'MEOWTH', CeladonMansion1FNidoranF: 'NIDORAN_F', PewterNidoran: 'NIDORAN_M',
	MrFujisNidorino: 'NIDORINO', MrFujisPidgey: 'PIDGEY', MrFujisPsyduck: 'PSYDUCK', Rattey: 'RATTATA', Speary: 'SPEAROW',
	NationalParkPersian: 'PERSIAN', AbraScript: 'ABRA', CopycatsDodrio: 'DODRIO', CelebritysFearow: 'FEAROW',
	RocketBaseMurkrow: 'MURKROW', PokemonFanClubBayleefScript: 'BAYLEEF', CeladonCityPoliwrath: 'POLIWRATH',
	CeruleanTradeSpeechHouseRhydonScript: 'KANGASKHAN',   // the script's name is older than its line: it is a KANGASKHAN
	CeruleanCitySlowbro: 'SLOWBRO', Route39Miltank: 'MILTANK', MoomooScript: 'MILTANK', UnionCaveLapras: 'LAPRAS',
	RocketElectrode1: 'ELECTRODE', RocketElectrode2: 'ELECTRODE', RocketElectrode3: 'ELECTRODE',
	// two little girls hand in hand, drawn with the odd tree's picture
	TrainerTwinsAnnandanne1: 'LITTLE_GIRL', TrainerTwinsAnnandanne2: 'LITTLE_GIRL',
};
const BY_ID = {
	BIG_SNORLAX: 'SNORLAX', VIGOROTH_CARRYING_BOX: 'VIGOROTH', VIGOROTH_FACING_AWAY: 'VIGOROTH', DRAGON: 'DRAGONITE', FAIRY: 'CLEFAIRY',
	'COPYCATS_HOUSE_2F:BIRD': 'PIDGEY', 'COPYCATS_HOUSE_2F:MONSTER': 'RHYDON',
	// JOEY's RATTATA (below) and MIKEY's PIDGEY (above), fighting across the path
	'ROUTE_30:MONSTER:24': 'RATTATA', 'ROUTE_30:MONSTER:25': 'PIDGEY',
};

// the graphics id somebody is drawn with: their own (`id`, or the one their event has), or a nearer one.
// null: nobody is there to draw (an empty DAY CARE pen)
export function lookId(ev, mapId = '', id = ev?.graphics_id) {
	const g = (id || '').replace(G, ''), script = String(ev?.script || ''), map = String(mapId || '').replace(/^MAP_(JOHKANTO_)?/, '');
	const pen = /^DAY_CARE_MON_([12])$/.exec(g);
	if (pen && /^ROUTE_34$/.test(map)) {
		const mon = Daycare.get().slots[pen[1] - 1];
		return mon?.speciesId ? G + mon.speciesId.toUpperCase() : null;
	}
	// ROUTES 40 and 41 dress their swimmers with the picture OLIVINE's rival has in town
	if (g === 'OLIVINE_RIVAL' && /^TrainerSwimmerm/.test(script)) return G + 'SWIMMER_M_WATER';
	if (g === 'SUPER_NERD' && /Eusine|EUSINE/.test(script + ev?.flag)) return G + 'EUSINE';
	if (g === 'VOLTORB' && /ROCKET_BASE_B2F_ELECTRODE/.test(ev?.flag || '')) return G + 'ELECTRODE';
	const as = BY_SCRIPT[script] || BY_ID[`${map}:${g}:${ev?.y}`] || BY_ID[`${map}:${g}`] || BY_ID[g] || /^SPECIES\((\w+)\)$/.exec(g)?.[1];
	return as ? G + as : id;
}
