// pokespire/js/realmap.js — THE CAMPAIGNS AS THEIR REGIONS REALLY ARE (owner, 2026-12-26: "I also want the region maps to
// be more specific to the region. Look at what pokemon are actually attainable before vs after the gyms of the regions.
// We want to make it realistic"; and the answers "Real tables, natives favored" and "Real teams"). From rules 32.
// Plans/POKESPIRE_REAL_REGIONS.md says where the facts come from.
//
//   - WHERE YOU ARE: each of a campaign's maps crosses the real places between one Gym and the next, in order, and a wild
//     Pokemon is one that lives in the place of its floor (wildplaces.js, generated). The region's own turn up twice as often.
//   - WHO YOU MEET: the Gym Leaders, the Elite Four, the Champion, the rival and the villains have their real teams.
//
// A run of earlier rules reads none of this: it keeps the teams of campaigns.js. Pure data and pure functions; the run's
// dice stay in run.js.
import { PLACES } from './wildplaces.js';
import { CAMPAIGN_IDS, CAMPAIGNS } from './campaigns.js';

/** How much oftener one of the region's own Pokemon turns up than its place's table says. */
export const NATIVE = 2;
/** A wild Pokemon is met evolved once the run is this many levels past the level it evolves at (no Butterfree before Brock). */
export const WILD_GROWS = 10;
/** The floors a campaign map has before its Gym: its places share them out in order. */
const FLOORS = 8;

/** The places a campaign's map crosses, in order (the last map: the way to the League). */
export const placesOf = (campaign, act) => (PLACES[campaign] || [])[act] || [];
/** The place a floor (row) of a campaign's map is in. On the way to the League it is the one
 *  floor of road before the doors; past them there is no wild place, and it is null. */
export function placeAt(campaign, act, row) {
	const list = placesOf(campaign, act), n = list.length;
	if (!n) return null;
	return act >= 8 ? (row > 0 ? null : list[n - 1]) : list[Math.min(n - 1, Math.floor((Math.max(0, row) * n) / FLOORS))];
}

// ---------------------------------------------------------------- the real teams
// The ace first, then the others with the strongest first. '$starter': the rival's starter, fully grown (Blue is both
// Kanto's rival and its Champion). '$other': the third starter, neither yours nor your rival's, fully grown (Kukui's).
// rival and villain: by the map they stand on (campaigns.js STORY; map 2 is index 1). The rival's starter leads anyway.
const t = (s) => s.split(' ');
export const REAL = {
	kanto: {
		gyms: ['onix geodude', 'starmie staryu', 'raichu voltorb pikachu', 'vileplume victreebel tangela', 'weezing muk koffing', 'alakazam kadabra mrmime venomoth', 'arcanine rapidash growlithe ponyta', 'rhyhorn nidoking nidoqueen dugtrio'].map(t),
		e4: ['lapras jynx dewgong cloyster slowbro', 'machamp onix hitmonchan hitmonlee', 'gengar arbok golbat haunter', 'dragonite aerodactyl gyarados dragonair'].map(t),
		champion: t('$starter pidgeot alakazam rhydon arcanine exeggutor gyarados'),
		rival: { 1: t('pidgeotto abra rattata'), 3: t('pidgeotto kadabra growlithe exeggcute gyarados'), 6: t('pidgeot alakazam growlithe exeggcute gyarados') },
		villain: { 2: t('rattata zubat ekans sandshrew'), 4: t('raticate koffing grimer golbat drowzee') },
		boss: t('nidoqueen kangaskhan rhyhorn nidorino'),
	},
	johto: {
		gyms: ['pidgeotto pidgey', 'scyther kakuna metapod', 'miltank clefairy', 'gengar haunter gastly', 'poliwrath primeape', 'steelix magnemite', 'piloswine dewgong seel', 'kingdra gyarados dragonair'].map(t),
		e4: ['xatu jynx exeggutor slowbro', 'crobat venomoth forretress muk ariados', 'machamp hitmontop hitmonlee hitmonchan onix', 'houndoom umbreon vileplume gengar murkrow'].map(t),
		champion: t('dragonite gyarados aerodactyl charizard'),
		rival: { 1: t('gastly zubat'), 3: t('gastly magnemite zubat'), 6: t('sneasel golbat magnemite haunter') },
		villain: { 2: t('rattata zubat ekans koffing'), 4: t('raticate golbat grimer koffing houndour') },
		boss: t('houndoom koffing houndour'),
	},
	hoenn: {
		gyms: ['nosepass geodude', 'makuhita machop', 'magneton magnemite voltorb', 'torkoal slugma', 'slaking vigoroth', 'altaria skarmory swellow pelipper', 'solrock lunatone', 'milotic whiscash seaking luvdisc sealeo'].map(t),
		e4: ['absol shiftry sharpedo mightyena cacturne', 'dusclops sableye banette', 'walrein glalie sealeo', 'salamence altaria flygon shelgon'].map(t),
		champion: t('metagross skarmory aggron cradily armaldo claydol'),
		rival: { 1: t('wailmer shroomish numel'), 3: t('wailmer shroomish numel'), 6: t('swellow wailmer shroomish numel') },
		villain: { 2: t('poochyena zubat carvanha'), 4: t('poochyena zubat carvanha wailmer') },
		boss: t('sharpedo mightyena golbat'),
	},
	sinnoh: {
		gyms: ['cranidos onix geodude', 'roserade cherubi turtwig', 'lucario machoke meditite', 'floatzel gyarados quagsire', 'mismagius gengar drifblim', 'bastiodon steelix bronzor', 'abomasnow medicham sneasel snover', 'luxray octillery ambipom raichu'].map(t),
		e4: ['drapion heracross vespiquen beautifly dustox', 'hippowdon golem sudowoodo whiscash quagsire', 'infernape rapidash drifblim steelix lopunny', 'bronzong alakazam medicham girafarig mrmime'].map(t),
		champion: t('garchomp lucario milotic spiritomb roserade gastrodon'),
		rival: { 1: t('starly'), 3: t('staravia buizel roselia ponyta'), 6: t('staraptor heracross floatzel roserade rapidash') },
		villain: { 2: t('zubat stunky glameow croagunk'), 4: t('golbat stunky glameow croagunk') },
		boss: t('honchkrow sneasel crobat'),
	},
	unova: {
		gyms: ['pansage lillipup', 'watchog herdier', 'leavanny whirlipede dwebble', 'zebstrika emolga', 'excadrill krokorok palpitoad', 'swanna swoobat unfezant', 'beartic vanillish cryogonal', 'haxorus fraxure druddigon'].map(t),
		e4: ['chandelure cofagrigus jellicent golurk', 'conkeldurr throh sawk mienshao', 'bisharp scrafty liepard krookodile', 'gothitelle reuniclus musharna sigilyph'].map(t),
		champion: t('volcarona accelgor bouffalant druddigon vanilluxe escavalier'),
		rival: { 1: t('purrloin'), 3: t('pidove liepard panpour'), 6: t('unfezant liepard simipour') },
		villain: { 2: t('patrat purrloin sandile'), 4: t('sandile watchog trubbish liepard scraggy') },
		boss: t('hydreigon cofagrigus bouffalant seismitoad bisharp eelektross'),
	},
	kalos: {
		gyms: ['vivillon surskit', 'tyrunt amaura', 'hawlucha mienfoo machoke', 'gogoat jumpluff weepinbell', 'heliolisk emolga magneton', 'sylveon mawile mrmime', 'meowstic sigilyph slowking', 'avalugg abomasnow cryogonal'].map(t),
		e4: ['talonflame pyroar torkoal chandelure', 'barbaracle clawitzer starmie gyarados', 'aegislash klefki probopass scizor', 'noivern dragalge altaria druddigon'].map(t),
		champion: t('gardevoir hawlucha tyrantrum aurorus gourgeist goodra'),
		rival: { 1: t('skitty'), 3: t('delcatty goomy'), 6: t('delcatty sliggoo') },   // (Shauna's Delcatty and Goodra, before they grew)
		villain: { 2: t('houndour zubat gulpin electrike scraggy croagunk'), 4: t('houndoom golbat scraggy croagunk mightyena swalot liepard') },
		boss: t('gyarados pyroar mienfoo murkrow'),
	},
	alola: {
		gyms: ['gumshoos yungoos', 'crabrawler makuhita mankey', 'wishiwashi alomomola', 'salazzle salandit', 'lurantis castform trumbeak', 'lycanroc_midnight boldore nosepass', 'vikavolt charjabug', 'mimikyu haunter gengar'].map(t),
		e4: ['crabominable hariyama primeape bewear poliwrath', 'lycanroc_midnight relicanth carbink golem_alola probopass', 'palossand sableye drifblim dhelmise froslass', 'toucannon skarmory crobat oricorio mandibuzz'].map(t),
		champion: t('$other lycanroc ninetales_alola braviary magnezone snorlax'),
		rival: { 1: t('pikachu'), 3: t('pikachu vaporeon'), 6: t('raichu_alola vaporeon komala') },
		villain: { 2: t('zubat drowzee salandit'), 4: t('golbat raticate_alola houndour mareanie') },
		boss: t('golisopod ariados masquerain pinsir'),
	},
	galar: {
		gyms: ['eldegoss gossifleur', 'drednaw arrokuda goldeen', 'centiskorch arcanine ninetales', 'machamp sirfetchd pangoro hitmontop', 'alcremie togekiss mawile weezing_galar', 'lapras eiscue darmanitan_galar frosmoth', 'obstagoon skuntank malamar scrafty', 'duraludon flygon sandaconda gigalith'].map(t),
		e4: ['grimmsnarl morpeko scrafty toxicroak liepard', 'hatterene rapidash_galar gardevoir mawile', 'coalossal stonjourner shuckle barbaracle', 'gengar cursola mimikyu yamask_galar'].map(t),
		champion: t('charizard dragapult haxorus aegislash'),
		rival: { 1: t('wooloo corvisquire'), 3: t('cramorant toxel silicobra'), 6: t('trevenant heatmor snorlax boltund') },
		villain: { 2: t('meowth_galar cufant ferroseed stunfisk_galar'), 4: t('durant bronzong klang mawile meowth_galar') },
		boss: t('copperajah klinklang perrserker ferrothorn escavalier'),
	},
	paldea: {
		gyms: ['teddiursa nymble tarountula', 'sudowoodo petilil smoliv', 'mismagius wattrel bellibolt luxio', 'crabominable veluza wugtrio', 'staraptor komala dudunsparce', 'toxtricity banette mimikyu houndstone', 'florges farigiraf gardevoir espathra', 'altaria frosmoth beartic cetitan'].map(t),
		e4: ['clodsire whiscash camerupt donphan dugtrio', 'tinkaton copperajah magnezone bronzong corviknight', 'flamigo tropius oricorio_pompom altaria staraptor', 'baxcalibur noivern haxorus dragalge flapple'].map(t),
		champion: t('glimmora espathra gogoat veluza avalugg kingambit'),
		rival: { 1: t('pawmi rockruff'), 3: t('lycanroc goomy pawmo'), 6: t('lycanroc sliggoo pawmot') },
		villain: { 2: t('shroodle yungoos murkrow houndour gulpin'), 4: t('croagunk primeape hattrem morgrem shroodle') },
		boss: t('sylveon umbreon vaporeon jolteon flareon leafeon'),
	},
};

/**
 * Everyone a campaign has you fight, with their real teams: [{ name, what, act, team }]. what: 'gym', 'e4', 'champion',
 * 'rival', 'villain' or 'boss'; act: the map they stand on (0 the first). Tokens ('$starter') are left as they are.
 */
export function trainersOf(campaign) {
	const C = CAMPAIGNS[campaign], T = REAL[campaign];
	if (!C || !T) return [];
	return [
		...C.gyms.map((g, i) => ({ name: g.name, what: 'gym', act: i, team: T.gyms[i] })),
		...C.e4.map((e, i) => ({ name: e.name, what: 'e4', act: 8, team: T.e4[i] })),
		{ name: C.champion.name, what: 'champion', act: 8, team: T.champion },
		...Object.entries(T.rival).map(([a, team]) => ({ name: C.rival.name, what: 'rival', act: +a, team })),
		...Object.entries(T.villain).map(([a, team]) => ({ name: C.villain.name, what: 'villain', act: +a, team })),
		{ name: C.villain.boss.name, what: 'boss', act: 5, team: T.boss },
	];
}

// ---------------------------------------------------------------- where each Pokemon lives
let FOUND = null;
/** Every place a species is met in the wild: [{ campaign, act, place }]. */
export function foundIn(id) {
	if (!FOUND) {
		FOUND = new Map();
		for (const campaign of CAMPAIGN_IDS) (PLACES[campaign] || []).forEach((list, act) => list.forEach((p) => {
			if (act >= 8 && p !== list[list.length - 1]) return;   // (the League's map has one road floor)
			for (const [x] of p.wild) { if (!FOUND.has(x)) FOUND.set(x, []); FOUND.get(x).push({ campaign, act, place: p }); }
		}));
	}
	return FOUND.get(id) || [];
}
