"""What the maps of part_west.py must hold beside their size, doors and joins. Read by atlas_make.py, which checks every name here.

Map names without "Hisui". Source: Plans/regions/HISUI.md; what is not in it is marked [ours]. A line that begins with 'wild:' says what lives
there and on what: every map under the sky and every cave has one, or a reason in QUIET. WISPS and UNOWN must add up to the numbers of the notes.
part_east.py has the same tables in atlas_holds_east.py."""

# the notes give 7 wisps to the village and 20 to each land, but no places for most: how they are spread is ours
WISPS = {
    'JubilifeVillage': 6, 'PreludeBeach': 1,
    'FieldlandsCamp': 1, 'AspirationHill': 1, 'FloaroGardens': 1, 'HorseshoePlains': 2, 'GruelingGrove': 1, 'WornBridge': 1, 'ObsidianFalls': 2, 'DeertrackPath': 1, 'DeertrackHeights': 1,
    'WindsweptRun': 1, 'NaturesPantry': 1, 'TidewaterDam': 1, 'TheHeartwood': 2, 'GrandtreeArena': 1, 'SandgemFlats': 1, 'RamanasIsland': 1, 'LakeVerity': 1,
    'GoldenLowlands': 2, 'MirelandsRiverValley': 1, 'SolaceonRuins': 1, 'DiamondHeath': 1, 'CloudpoolRidge': 1, 'BravaArena': 1, 'ShroudedRuins': 1, 'DiamondSettlement': 1, 'LakeValor': 1,
    'BolderollSlope': 1, 'ScarletBog': 1, 'GapejawBog': 2, 'SludgeMound': 1, 'BogboundCamp': 1, 'UrsasRing': 1, 'HolmOfTrials': 1, 'CottonsedgePrairie': 1, 'DroningMeadow': 1,
}
WISPS_OF = {'JUBILIFE VILLAGE': 7, 'OBSIDIAN FIELDLANDS': 20, 'CRIMSON MIRELANDS': 20}
UNOWN = {
    'JubilifeVillage': ['H', '?'], 'GalaxyHall_Roof': ['W'], 'GruelingGrove': ['E'], 'ObsidianFalls': ['G'], 'LakeVerity': ['I'], 'TidewaterDam': ['S'], 'GrandtreeArena': ['X'],
    'DiamondSettlement': ['A'], 'GoldenLowlands': ['D'], 'ShroudedRuins': ['K'], 'SludgeMound': ['M'], 'ScarletBog': ['V'],
}
UNOWN_OF = {'JUBILIFE VILLAGE': 'HW?', 'OBSIDIAN FIELDLANDS': 'EGISX', 'CRIMSON MIRELANDS': 'ADKMV'}

# maps under the sky or in the rock where nothing wild lives, and why
QUIET = {
    'GalaxyHall_Roof': 'a roof',
    'VerityCavern': 'the lake\'s guardian alone lives here',
    'ValorCavern': 'the lake\'s guardian alone lives here',
    'ShroudedRuins_InnerRoom': 'a sealed room, opened by the story',
    'SolaceonRuins_Shaft': 'a stair',
}

HOLDS = {
    # ---------------------------------------------------- JUBILIFE VILLAGE
    'JubilifeVillage': [
        'rows of the plan from N to S: homes and halls 3 to 10, FLOARO MAIN STREET 11 to 13, the shops 14 to 19, a quay lane 20 to 22, the MILKIWA RIVER 23 to 27, and S of it farm, homes and pastures 28 to 57. A shop stands S of the street, so its door looks S on the quay lane and its back with a sign on the street [ours]',
        'one straight line N to S, columns 26 to 29: the door of GALAXY HALL and its square, an open gap between the shops, CANALA BRIDGE with the water wheel, CANALA AVENUE, the seaside gate',
        'N side of the street from W to E: training yard with the ring and its hall (columns 2 to 12), trading post (13 to 17), folk shrine with the charm stone and its lady, BONN\'s candy stand (18 to 20), GALAXY HALL (21 to 38), a GINKGO cart, your house with a clothesline behind it (41 to 46), photo studio (49 to 54), a second GINKGO cart by the front gate',
        'S side from W to E: craftworks with a strip of grass (14 to 19), THE WALLFLOWER with tables under a red awning and BENI, a front (20 to 24), the gap, general store (31 to 36), a second eating house, a front (38 to 42), hairdresser (44 to 48), clothier (50 to 55)',
        'the front gate at the E end, rows 19 to 21: the street bends S round the clothier to it; watch tower, welcome sign',
        'the river: out under the E stockade by a water gate, W end under the W stockade into the sea behind it [ours]; three bridges: W to the farm, the middle one, E to the homes',
        'S bank, W: the farm, columns 2 to 13, rows 29 to 45, rocks in one corner, ground in three stages (requests 27, 42, 60), farmhouse, haystack',
        'S bank, both sides of the avenue: house sites of 5 x 5 with a lane between: two columns W of it (14 to 18, 20 to 24), three E of it (31 to 35, 37 to 41, 43 to 47), rows 29 to 33, 35 to 39, 41 to 45, 47 to 51. The riverside home in the first row; the knot of four with a gap (IDA\'s and three neighbours) about the second and third row E; the rival\'s home and the six corps quarters fill the others; SANQUA\'s home alone at the S end',
        'S bank, E: two to four fenced pastures with a small pond and a stream, and MARIE (columns 49 to 70, rows 29 to 45); under them the building site and an empty plot (rows 47 to 57)',
        'a small hill W of the seaside gate; the stockade all round',
        'three alleys with a corner for a BIDOOF each: behind the trading post, between the two eating houses and the river, behind the photo studio (request 8); MR. MIME stands in an alley (request 21)',
        'eaves where CHIMECHO hangs, never at IDA\'s own house: the farmhouse, the Training Grounds, the house next to IDA\'s; the fourth is the beach hut (request 85)',
        'room for about thirty people out of doors: MARLI, TOSHI, DORIAN, TSUMUGI, CLARISSA, ANDRA, PAIRA, BELAMY, SHINON, CECI, ALMOUS, MANI, RYE, ASABEI, NETTA, RISA, ZEKE, LEIF walk street, square and farm; VESSA (request 22) by the shrine; MAI at the front gate and before the hall (96 to 99)',
        'battles: VOLO at the gate, the rival on the square and in the ring, ADAMAN before the hall; GARED\'s row of battles on the Training Grounds (requests 108 to 122)',
        'wild: [ours] MAGIKARP and BUIZEL in the river, for a rider on BASCULEGION'],
    'PracticeField': ['still pool with OSHAWOTT, rocks with CYNDAQUIL, bushes with ROWLET: the three are caught here', 'straw targets for throwing, TAGGART beside them (request 26)', 'the seaside gate in the N, a dip in the dunes in the W',
                      'wild: [ours] BIDOOF and STARLY in the grass round the pool, once the three are caught'],
    'PreludeBeach': ['four screens by four of pale sand between grey cliffs', 'the spot in the E where you wake', 'the long pier with a boat; its captain sails to KANTO', 'a hut with barrels and crates that nobody can enter, a CHIMECHO under its eaves (request 85)', 'KAMADO on the pier for the last battle there (step 39)',
                     'MIKI by the hut in the evening (request 7)', 'wild: DRIFLOON at dusk (request 7); TENTACOOL in the sea [ours]'],
    'GalaxyHall_1F': ['CYLLENE\'s desk of the SURVEY CORPS straight ahead; KOCHIKA (request 103)', 'LAVENTON\'s corner on the left: blackboard, board of requests', 'the MEDICAL CORPS on the right: PESSELLE, six beds', 'BAGIN by the W stairs (satchel)', 'stairs up and down'],
    'GalaxyHall_2F': ['offices of the CONSTRUCTION, SECURITY and AGRICULTURE CORPS', 'UMBREON (request 52)'],
    'GalaxyHall_3F': ['KAMADO\'s desk, his armour, tall windows', 'the door to the balcony'],
    'GalaxyHall_B1': ['the SUPPLY CORPS: TAO HUA, shelves, a counter'],
    'GalaxyHall_Roof': ['the two MAGIKARP; a view over the village'],
    'JubilifeVillage_YourQuarters': ['hearth, futon, chest (RARE CANDY), mirror, half a wall', 'five free tiles in a row for ROTOM\'s machines'],
    'JubilifeVillage_RivalsHouse': ['REI or AKARI; a map with pins [ours]'],
    'JubilifeVillage_TrainingHall': ['ZISU; the ring; the Paths of request 102'],
    'JubilifeVillage_Craftworks': ['ANVIN; a bench for crafting'],
    'JubilifeVillage_GeneralStore': ['CHOY; the counter'],
    'JubilifeVillage_Clothier': ['ANTHE; racks; a mirror'],
    'JubilifeVillage_Hairdresser': ['EDITH, later AREZU'],
    'JubilifeVillage_PhotoStudio': ['DAGERO; camera, painted backdrops'],
    'JubilifeVillage_TradingPost': ['SIMONA; lost satchels; evolution goods'],
    'JubilifeVillage_Farmhouse': ['COLZA, MILLER, KIT'],
    'JubilifeVillage_SurveyQuarters': ['four bunks'],
    'JubilifeVillage_SecurityQuarters': ['four bunks; RADISA (requests 12, 53, 80)'],
    'JubilifeVillage_AgricultureQuarters': ['four bunks; KICHI (request 17)'],
    'JubilifeVillage_SupplyQuarters': ['four bunks; WARD (request 64)'],
    'JubilifeVillage_ConstructionQuarters': ['four bunks'],
    'JubilifeVillage_MedicalQuarters': ['four bunks'],
    'JubilifeVillage_SanquasHouse': ['SANQUA; PICHU at midnight (request 16)'],
    'JubilifeVillage_RiversideHouse': ['BEAUREGARD (requests 1, 10)'],
    'JubilifeVillage_IdasHouse': ['IDA (request 85): the four CHIMECHO hang elsewhere'],
    # ---------------------------------------------------- OBSIDIAN FIELDLANDS
    'FieldlandsCamp': ['the road down from the village gate, with VOLO\'s first talk; a grassy shelf with a view over the plains', 'two white tents, one of them entered; fire, bench, supply clerk, LAVENTON, later MEDI (request 92: GRACIDEA)', 'room for MOREL, YEO, BJORN, HIEMO',
                       'the MILKIWA RIVER: in from the village on rows 5 to 9 of the W side, S of the road and under its bank, down in two small steps to a pool at the foot of the hill towards FLOARO GARDENS, where it ends [ours]; shut to a rider at the stockade for good',
                       'wild: BIDOOF, STARLY and SHINX in two small patches [ours]'],
    'FieldlandsCamp_Tent': ['rest and boxes'],
    'AspirationHill': ['ORAN trees; the first throw at a BIDOOF, a STARLY, a SHINX', 'the W arm of the river along the foot of the slope: in from the E on rows 19 to 22, W, then out to the S on columns 21 to 25; the rope bridge on columns 42 to 44 is the one dry way over it, torches at both ends, the guard on it',
                      'the arm is a wall until BASCULEGION: deep water from bank to bank, no ford', 'wild: BIDOOF, STARLY, SHINX, at night DRIFLOON in long grass on the slope'],
    'FloaroGardens': ['flower beds in two states: dry until MEDI\'s request, then in bloom', 'a plateau with a single tree', 'old verse 19 on the N side', 'ORAN and SITRUS trees', 'SHAYMIN with the GRACIDEA', 'alpha LUXIO', 'wild: WURMPLE, SILCOON, CASCOON, PICHU, SHINX, BEAUTIFLY, DUSTOX in the grass'],
    'HorseshoePlains': ['six ponds like horseshoes, reeds', 'the hill of two steps in the NE with the alpha RAPIDASH; the shiny PONYTA (request 19)', 'the river along the E side; its W arm leaves it at rows 40 to 44 and runs W along the S side to rows 45 to 48 of the W border: deep, no ford, no bridge on this map',
                        'S of the arm a shelf of bank four to five rows deep under the cliff of the Heights: the foot of the climb stands on it, so one needs BASCULEGION as well as SNEASLER here', 'ORAN, CHERI, a LEPPA tree', 'an apricorn tree',
                        'wild: BIDOOF, EEVEE, WURMPLE, PONYTA, MIME JR., SHINX in the grass, BUIZEL by the ponds'],
    'GruelingGrove': ['the pond with the island for one tree', 'the hive\'s mouth in the trees', 'the track E to the MIRELANDS', 'NANAB trees; THUNDER STONE ore', 'alphas HERACROSS and, in the S, GRAVELER', 'wild: COMBEE, MOTHIM, BEAUTIFLY in the grass, BURMY in trees'],
    'GruelingGrove_HiveHollow': ['alpha VESPIQUEN (step 34), the STONE plate', 'wild: COMBEE on the floor of the hollow'],
    'WornBridge': ['one whole span; W of it a broken one that ends in the air: from it one drops on a ledge of this same map, and steps lead from the ledge back up to the W road, rows 11 to 15. No jump goes over the border', 'a small isle of grass downstream', 'alpha FLOATZEL', 'wild: GEODUDE, at night ZUBAT, in thin grass; BUIZEL in the river'],
    'ObsidianFalls': ['the river that comes over the N cliff and makes the fall; the lake, islets; an isle with the stranger who asks riddles', 'the tunnel\'s mouth in the S cliff', 'old verse 15 above it; THUNDER STONE ore', 'alphas BLISSEY high up and MAGIKARP by the outflow', 'wild: MACHOP, MACHOKE, HAPPINY, CHANSEY in the grass, MAGIKARP and GYARADOS in the lake'],
    'OreburrowTunnel': ['a bend at each end, a wide hall between; the giant boulder', 'ore of three kinds; WATER STONES', 'alpha ONIX (request 103)', 'wild: MACHOP, HAPPINY, ZUBAT, GEODUDE and GRAVELER on the cave floor'],
    'DeertrackPath': ['the cutting with torches; MAI\'s tent; WYRDEER\'s call (MIND plate)', 'the W arm of the river down the W side, columns 1 to 5, a wall to walkers until BASCULEGION; its E bank with an alpha SNORLAX', 'ORAN and CHERI trees', 'wild: KRICKETOT, MUNCHLAX, STARLY, at night ZUBAT, in the grass'],
    'DeertrackPath_MaisTent': ['MAI and MUNCHLAX; five VIVICHOKE'],
    'DeertrackHeights': ['the spire, ruins at the N way in, KRICKETUNE\'s place before them (step 3)', 'HEIGHTS CAMP: two tents, one of them entered', 'the balloon man (request 15)', 'the cliff to the plains; a thin stream over the plateau', 'alpha STANTLER',
                         'MAI at HEIGHTS CAMP (request 95)', 'wild: GEODUDE, SHINX, STANTLER, CHIMCHAR, MONFERNO, ZUBAT in the grass'],
    'DeertrackHeights_Tent': ['rest and boxes'],
    'WindsweptRun': ['the arm of the river in at the N on columns 1 to 5, then out by the W side into the channel to the flats, rows 12 to 21: a wall until BASCULEGION', 'three small beaches; the reef in the S; old verse 14 on the W cliff', 'CHIMCHAR (request 20)', 'FIRE STONE ore, an ORAN tree', 'alpha STARAVIA', 'wild: ABRA, KRICKETOT, KRICKETUNE, BUIZEL, STARLY in the tall grass'],
    'NaturesPantry': ['berry trees and mushrooms on orange ground; the pocket of the PARAS', 'WANDA (request 77)', 'CHERI trees, FIRE STONE ore', 'alpha PARASECT', 'wild: PICHU, PIKACHU, PARAS, KRICKETUNE, STARAVIA in the grass'],
    'TidewaterDam': ['the dam to walk on; under it the river goes to the sea', 'FIRE STONE ore', 'alphas BIBAREL and KRICKETUNE', 'wild: BIDOOF, BIBAREL, KRICKETOT, STARAVIA in the grass'],
    'TheHeartwood': ['MOSS ROCK in the W; the stream and its pools', 'torches and columns to LIAN\'s posts', 'the spit in the S', 'NANAB trees, FIRE STONE ore', 'alphas SCYTHER and, at the end of the spit, LOPUNNY; by night GOLBAT outside the tunnel\'s S mouth', 'wild: PSYDUCK, BUNEARY, SCYTHER, WURMPLE, BEAUTIFLY, COMBEE in the moss'],
    'GrandtreeArena': ['the great tree with ropes and charms; KLEAVOR in the pit (INSECT plate); IRIDA after it', 'ORAN and SITRUS trees', 'wild: [ours] SCYTHER in the grass between the outer roots, once KLEAVOR is calm'],
    'SandgemFlats': ['pools, reeds, big stones', 'an ORAN tree, FIRE STONE ore', 'alpha ALAKAZAM on the hill', 'wild: MIME JR., MR. MIME, ABRA, KADABRA, SHELLOS, GASTRODON in the grass, MAGIKARP in the pools'],
    'RamanasIsland': ['the ring of hills with one way through, the wood inside', 'old verse 17 on the SE shore', 'ZORUA (request 95)', 'NANAB and PINAP trees, WATER STONE ore', 'alpha INFERNAPE, later LANDORUS', 'wild: SHELLOS, GASTRODON, AIPOM, CHIMCHAR in the grass, QWILFISH in the sea'],
    'LakeVerity': ['the ring of hills with a gap S; the lake; the isle with the cavern\'s wall', 'a SITRUS tree, WATER STONE ore', 'alpha GYARADOS', 'wild: LUXIO, LUXRAY, DRIFBLIM in the grass, MAGIKARP and GYARADOS in the lake'],
    'VerityCavern': ['MESPRIT\'s trial (step 26)'],
    # ---------------------------------------------------- CRIMSON MIRELANDS
    'GoldenLowlands': ['the way in from the grove; the camp on a dry shelf in the W: tents, fire, supply clerk', 'golden grain, log crossings, the narrow bridge E to the ruins', 'MELLI (request 97), BERRA (30), MARTIA (32), REN (35)', 'a PECHA tree', 'alpha RAICHU on the N cliffs',
                       'trees with the leaf things', 'wild: PSYDUCK, BUDEW, KRICKETUNE, PARAS, CARNIVINE, PIKACHU in the grain'],
    'GoldenLowlands_Tent': ['rest and boxes'],
    'MirelandsRiverValley': ['the abandoned camp of the three (step 7): a torn tent, ashes, a cart [the cart is ours]; COIN', 'WANDA lost by the river (request 38)', 'the river out of the hills: it seeps from under fallen rock that lies from bank to bank on the N border, so nobody swims in or out; the gate of poles in the N shuts the path beside it', 'wild: [ours] BUDEW, PARAS and, at night, GASTLY in the thin wood, as in the lowlands'],
    'SolaceonRuins': ['the ramp to the arch and the column in the air; VOLO\'s battle; CALABA', 'the mouth of the shaft; WATER STONE ore', 'THUNDER STONE ore', 'wild: [ours] PARAS and RHYHORN in the grass by the ramp, at night GASTLY'],
    'SolaceonRuins_Shaft': ['the long stair'],
    'SolaceonRuins_Chamber': ['the wall of signs with a missing piece; the words about ten shapes', 'wild: [ours] ZUBAT and GOLBAT on the cave floor'],
    'DiamondHeath': ['dark trees on red stone; broad steps N to S', 'a tree with a LEAF STONE', 'alpha RHYHORN; ONIX S of the settlement', 'wild: PARAS, PARASECT, RHYHORN, at night ZUBAT, in the heath; GEODUDE and BONSLY in ore'],
    'CloudpoolRidge': ['hollows full of mist; torches up to the stair; the foot of the long stair; its lower flight ends on a landing [ours] with the two guards', 'trees with KING\'S LEAF and DAZZLING HONEY', 'alphas ROSERADE by day, HONCHKROW by night', 'wild: COMBEE, ROSELIA, KRICKETUNE, PARASECT, MURKROW in the heath'],
    'BravaArena': ['the upper stair in two flights, the altar on the landing between them, a column on each side; the round floor with LILLIGANT (MEADOW plate); the pond in the W', 'the woman with the OLD GATEAU', 'WATER STONE ore', 'a tree with the leaf things: LEAF STONE, KING\'S LEAF, honey', 'wild: [ours] PETILIL in the grass by the pond, once LILLIGANT is calm'],
    'ShroudedRuins': ['the temple with an arch on each side; the KEYSTONE on its knoll in the E (SPIRITOMB, request 22)', 'cairns, one of them a worn stone with a verse (old verse 2); the slanted pillar', 'WATER STONE ore', 'alpha LICKILICKY', 'the road N behind the temple',
                      'wild: RHYHORN, LICKITUNG, RALTS, KIRLIA, at night GASTLY and HAUNTER, in the wet grass'],
    'ShroudedRuins_InnerRoom': ['the tablet at the front, the four blocks behind it; the RED CHAIN (step 29)'],
    'DiamondSettlement': ['seven round homes in a ring, three of them entered; the stone with its dial; blue banners, torches', 'the flat hill in the S; room for about nineteen people', 'ADAMAN (request 89), IRIDA (107)', 'wild: [ours] BUDEW and BONSLY at the edge of the wood in the N'],
    'DiamondSettlement_AdamansHome': ['ADAMAN; rest'],
    'DiamondSettlement_WestHome': ['people of the clan'],
    'DiamondSettlement_SouthHome': ['people of the clan'],
    'LakeValor': ['the ring; the isle with the cavern\'s wall; the fall in the SW with three trees over it', 'alpha WHISCASH', 'wild: ONIX and COMBEE in the grass of the ring, BARBOACH and WHISCASH in the lake'],
    'ValorCavern': ['AZELF\'s trial (step 27)'],
    'BolderollSlope': ['boulders of four sizes with lanes between them', 'HOPO berries', 'THUNDER STONE ore', 'wild: RHYHORN, GEODUDE, GRAVELER, TOGETIC in the grass between the stones'],
    'ScarletBog': ['three rings of mud with islets in them', 'the building place of request 31 seen to the E', 'PECHA tree, FIRE STONE ore', 'alphas SKUNTANK and, in the W, TANGROWTH', 'wild: HIPPOPOTAS, STUNKY, SKUNTANK, CROAGUNK in the mud'],
    'GapejawBog': ['three small stone houses, fallen columns, paving on the dry strip; the stair with an arch in the S', 'old verse 1; YOJIRO\'s charm (request 40)', 'herbs in patches', 'alphas PACHIRISU and, in the W, URSARING', 'THUNDER STONE ore', 'wild: BIDOOF, CROAGUNK, TANGELA, ROSELIA, RALTS, YANMA in the sedge, BARBOACH in the pools'],
    'SludgeMound': ['the ring of mud with URSALUNA (step 8, EARTH plate); CALABA', 'old verse 9 in the SE; herbs, HOPO berries', 'alpha HIPPOWDON', 'wild: HIPPOPOTAS, HIPPOWDON in the mud; GEODUDE in ore'],
    'BogboundCamp': ['two ramps between the shelf and the bog', 'a building place until request 31 (MALDON, ODO), then a camp: tents, fire, supply clerk', 'wild: STUNKY in the reeds (request 31), CROAGUNK [ours]'],
    'BogboundCamp_Tent': ['rest and boxes'],
    'UrsasRing': ['trees from green to dead in a ring; a pond with an islet in the W; HOPO berries, WATER STONE ore', 'alpha URSARING', 'wild: TEDDIURSA, YANMA, GEODUDE, BIBAREL in the grass'],
    'HolmOfTrials': ['round pools in gold grass; most of the area\'s herbs', 'alphas TOXICROAK, SLIGGOO, TORTERRA', 'wild: PSYDUCK, GOLDUCK, PETILIL, TOXICROAK, GOOMY in the grass'],
    'CottonsedgePrairie': ['the low hill with one tree; old verse 13 in the flowers', 'CHESTO trees', 'alphas CARNIVINE and VESPIQUEN', 'wild: PACHIRISU, TOGEPI, PETILIL, at night HAUNTER, in the white grass'],
    'DroningMeadow': ['low shelves in the N; the pond of flowers with TURTWIG (request 62)', 'CHESTO and HOPO berries, trees with honey', 'alpha YANMEGA', 'trees with the leaf things', 'wild: PARAS, PARASECT, YANMA, COMBEE, BIBAREL in the flowers'],
}

# named spots beside those of necks, climbs and links. fly-landing: BRAVIARY may land there once one has been there
SPOTS = {
    'JubilifeVillage': ['fly-landing', 'hall-square', 'training-ring', 'charm-stone', 'welcome-sign', 'farm-field', 'pasture', 'building-site', 'second-cart', 'bidoof-alley-1', 'bidoof-alley-2', 'bidoof-alley-3', 'mr-mime-alley', 'eaves-farmhouse', 'eaves-training', 'eaves-neighbour'],
    'PracticeField': ['pool', 'rocks', 'bushes', 'targets'],
    'PreludeBeach': ['wake', 'pier-end', 'eaves-hut'],
    'FieldlandsCamp': ['fly-landing', 'camp-fire', 'volo-first-talk'],
    'AspirationHill': ['first-catch'],
    'FloaroGardens': ['flower-beds', 'shaymin'],
    'HorseshoePlains': ['alpha-rapidash', 'shiny-ponyta'],
    'DeertrackPath': ['wyrdeer'],
    'DeertrackHeights': ['fly-landing', 'camp-fire', 'kricketune', 'spire', 'balloon-man'],
    'ObsidianFalls': ['riddle-isle'],
    'OreburrowTunnel': ['giant-boulder'],
    'TheHeartwood': ['moss-rock'],
    'GrandtreeArena': ['kleavor'],
    'GruelingGrove_HiveHollow': ['vespiquen'],
    'RamanasIsland': ['landorus'],
    'VerityCavern': ['mesprit'],
    'GoldenLowlands': ['fly-landing', 'camp-fire'],
    'MirelandsRiverValley': ['coin'],
    'SolaceonRuins': ['volo-battle'],
    'SolaceonRuins_Chamber': ['sign-wall'],
    'BravaArena': ['lilligant', 'altar'],
    'ShroudedRuins': ['keystone', 'cairn-stone'],
    'ShroudedRuins_InnerRoom': ['red-chain'],
    'DiamondSettlement': ['fly-landing', 'dial-stone', 'adaman-battle'],
    'ValorCavern': ['azelf'],
    'ScarletBog': ['ring-mud'],
    'SludgeMound': ['ursaluna'],
    'BogboundCamp': ['fly-landing', 'camp-fire'],
    'UrsasRing': ['alpha-ursaring'],
    'LakeValor': ['three-trees'],
}

# a road of tools/regions/HISUI/chokes.json that has no edge of its own on the ground, and why
OVER = {
    ('Training Grounds', 'Prelude Beach'): 'one road, not two: the seaside gate of the village, the PRACTICE FIELD, the beach; the hall itself has no back way',
}

LEFT_OUT = {
    'the second eating house': 'a front on the main street, its door is shut',
    'the hut on the beach': 'nobody enters it in the notes',
    'the other fronts of the knot of four homes': 'nobody to meet there; the homes with somebody in them are entered',
    'four of the seven homes of the DIAMOND CLAN': 'fronts; ADAMAN\'s and two more are entered',
    'the second tent at each camp': 'one tent of each camp is entered, the other stands closed',
}

# what the notes leave to the owner, and what stands here until then
OWNER = {
    'the welcome sign': 'by the front gate in the E, not by the seaside gate',
    'your quarters': 'one screen with half a wall, not two rooms',
    'OREBURROW TUNNEL': 'one map with a bend at each end and a wide hall between',
    'the KEYSTONE of the SHROUDED RUINS': 'E of the temple',
    'the second eating house': 'a front only',
    'the way to the beach': 'one road, by the seaside gate and the PRACTICE FIELD; the training hall has no back way',
    'FLOARO GARDENS': 'dry until MEDI\'s request, then in bloom: one map in two states',
    'SLUDGE MOUND': 'a ring of mud with a rim, not a hill',
    'DRONING MEADOW': 'the maze of shelves in the N, the meadow round the pond in the S',
    'the ford between ASPIRATION HILL and SANDGEM FLATS': 'deep water, so that nobody wades round BASCULEGION',
    'WORN BRIDGE': 'one span is whole; from the broken one a jump down to a ledge on the same map, with steps back up',
    'the shops of the village': 'S of the main street with their doors on a quay lane by the river [ours]: a door of this engine is entered from the S',
    'the seaside gate': 'straight S of GALAXY HALL and the middle bridge',
    'the two landings of the long stair to LILLIGANT': 'the notes know one, with the altar; the lower one, where the two guards of the DIAMOND CLAN stand, is ours',
    'the E river between BOLDEROLL SLOPE and DRONING MEADOW': 'no way through [ours]: its banks are sheer and boulders lie in it',
    'the MIRELANDS RIVER VALLEY': 'name and map are ours: the notes have the camp, the river and the gate, and no name for the ground they stand on',
    'small furniture': 'model village, sand glass, wooden BIDOOF weight, folded paper, carved antlers, cart: ours, one line each in the entries',
    'the arm of the river in the FIELDLANDS': 'deep all along, one rope bridge; so the slopes S of it are shut until step 2 and can be swum to from step 12',
    'the hive hollow': 'a small map of its own behind a door of wax',
    'camp tents': 'one is entered at each camp, all on one plan',
    'the shops after the frenzy at MOONVIEW ARENA': 'a change of looks only, no second maps',
    'a night\'s rest with the DIAMOND CLAN': 'ADAMAN\'s home lets you rest, there is no inn',
    'the SUPPLY CORPS': 'in the basement of GALAXY HALL',
    'the MILKIWA RIVER at the stockade': 'a water gate that never opens [ours]: otherwise the river were a second way out of the village',
    'the outflow of the lake at OBSIDIAN FALLS': 'rapids nobody swims [ours]: the notes give no road there',
    'the lakes': 'in the order VERITY, VALOR, ACUITY',
    'wild ones where the notes name none': 'common ones of the same land, marked [ours], since no map one can catch on may be empty',
    'where the wisps stand': 'the notes give only 7, 20 and 20 for the three lands; the spread over the maps is ours',
}

# where BRAVIARY may land only under a condition. from: the step after which; shutFrom, shutUntil: not between these two; what: the rule in words
FLY_IF = {
    'JubilifeVillage': dict(shutFrom='avalugg', shutUntil='redchain', what='not while you are cast out: from mission 13 until mission 17'),
    'BogboundCamp': dict(what='the camp is pitched by request 31: no landing before'),
}

# Section 13b of the notes: kinds the game keeps to rifts, crowds or evolving. Each needs a patch of its grass, water or cave floor here
HOMES = {
    'AspirationHill': 'ROWLET in the grass', 'GruelingGrove': 'DARTRIX, DECIDUEYE and SCIZOR under the trees',
    'HorseshoePlains': 'CYNDAQUIL, QUILAVA', 'FirespitIsland': 'TYPHLOSION, FLAREON, MAGMORTAR on the warm rock', 'WornBridge': 'OSHAWOTT, DEWOTT by the water',
    'IslespyShore': 'SAMUROTT by the water', 'WaywardWood': 'WYRDEER deep in the wood', 'TheHeartwood': 'KLEAVOR once the noble is calm; LEAFEON',
    'UrsasRing': 'URSALUNA on nights of a full moon', 'TranquilityCove': 'BASCULEGION in the water', 'ClamberclawCliffs': 'SNEASLER', 'LunkersLair': 'OVERQWIL in the deep water',
    'CottonsedgePrairie': 'LILLIGANT', 'WindbreakStand': 'ARCANINE', 'SacredPlaza': 'ELECTRODE', 'BathersLagoon': 'VAPOREON in the water', 'CloudcapPass': 'JOLTEON',
    'HeartsCrag': 'ESPEON by day, UMBREON by night', 'IcepeakCavern': 'GLACEON', 'FloaroGardens': 'SYLVEON among the flowers', 'DeadwoodHaunt': 'GENGAR at night',
    'AvaluggsLegacy': 'WEAVILE', 'ArenasApproach': 'BRAVIARY', 'PrimevalGrotto': 'CRANIDOS, RAMPARDOS, SHIELDON, BASTIODON', 'LakeAcuity': 'PORYGON, PORYGON2, PORYGON-Z',
    'CelesticaTrail': 'MAGNEMITE, MAGNETON', 'ShroudedRuins': 'SPIRITOMB, once, after the 107 wisps (request of VESSA)', 'SolaceonRuins_Chamber': 'UNOWN, after the 28 are found',
}

# Many maps of a land share one sheet. What stands on this map and on no other of the same sheet, so that nobody mistakes two of them
ONLY = {
    'FieldlandsCamp': 'the white tents on a view shelf, log tops of the stockade along the W border, no berry tree',
    'AspirationHill': 'the guarded rope bridge with four torches; one bare slope with nothing on it but its long grass',
    'FloaroGardens': 'beds of flowers in rows, the one tree on its plateau',
    'HorseshoePlains': 'the six curved ponds, the hill of two steps, the apricorn tree',
    'DeertrackPath': 'the cutting with log walls, the tent with antlers, trees on both sides of the path',
    'WindsweptRun': 'long grass that all leans one way, three beaches in a row, the reef',
    'NaturesPantry': 'orange ground, mushrooms taller than you, berry trees in a double row',
    'TidewaterDam': 'the dam and the still water behind it, stumps with gnawed ends',
    'RamanasIsland': 'the ring of hills round a wood, sand on every side',
    'GoldenLowlands': 'the golden grain and the log crossings, the arena\'s cream wall in the N',
    'MirelandsRiverValley': 'a thin living wood, the torn tent, the river under fallen rock',
    'BolderollSlope': 'boulders of four sizes on red earth, no water at all',
    'ScarletBog': 'three rings of red mud, one inside the other',
    'GapejawBog': 'the sunken houses, fallen columns, the stair with an arch',
    'SludgeMound': 'one ring of brown mud with a raised rim and steam over it',
    'BogboundCamp': 'the grey tents on a dry shelf with two ramps',
    'UrsasRing': 'the ring of trees from green to dead, the pond with an islet',
    'HolmOfTrials': 'gold grass between round pools, water on both sides',
    'CottonsedgePrairie': 'white tufts of grass as far as one sees, one low hill with one tree',
    'DroningMeadow': 'the maze of low shelves, flowers round a pond, trees with honey',
}
