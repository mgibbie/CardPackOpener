"""What the maps of the main land must hold beside their size and their doors. Read by atlas_make.py, which checks every name here.

Map names without "Galar" (so GalarMine is 'Mine'). Source: the entries of Plans/regions/GALAR.md, part 1; how the things lie in the map is ours.
The maps of the Wild Area, the Isle and the Tundra have the same tables in atlas_holds_wild.py."""

# the words of the notes a map stands on, where its own name is not in them; each must stand in the notes to the letter (case aside)
NAMED = {
    'MineNo2': 'GALAR MINE NO. 2',
    'Postwick_HopsHome': "HOP and LEON's home",
    'Wedgehurst_PokemonCenter': 'the CENTER to the N',
    'Wedgehurst_WestHouse': 'two or three houses',
    'Wedgehurst_SouthHouse': 'two or three houses',
    'Motostoke_PokemonCenter': 'Two CENTERS',
    'Motostoke_Terrace_WestCenter': 'W second counter',
    'Turffield_PokemonCenter': 'CENTER at the way in; flower shop',
    'Turffield_NorthHouse': 'TURFFIELD STADIUM (Grass gym); houses',
    'Turffield_RiverHouse': 'TURFFIELD STADIUM (Grass gym); houses',
    'Hulbury_PokemonCenter': 'CENTER by the W way in',
    'Hulbury_DeliveryHouse': 'a house by the station',
    'Hammerlocke_PokemonCenter': 'Three CENTERS',
    'Hammerlocke_West_WestCenter': 'Three CENTERS',
    'Hammerlocke_East_EastCenter': 'Three CENTERS',
    'Hammerlocke_East_FriendsHouse': 'House E of the CENTER',
    'Hammerlocke_East_WeatherHouse': 'Second house on the way to the station',
    'StowOnSide_PokemonCenter': 'CENTER at the E way in',
    'Ballonlea_PokemonCenter': 'CENTER facing the way in',
    'Motostoke_Terrace_BudewDropInn_FarLeftRoom': 'In the far-left room upstairs',
    'Hammerlocke_West_HairSalon': 'Salon',
    'Circhester_HairSalon': 'salon far E',
    'Wyndon_HairSalon': 'Salon',
    'Route7_East': 'the E half',
    'CirchesterStadium_Mission_Storm': 'the last in a sandstorm or snowfall',
    'Spikemuth_StoreRoom': 'two wait in a store room',
    'Circhester_PokemonCenter': 'CENTER on the left at the S way in',
    'Circhester_HotelIoniaWest': 'two houses NW and NE of the square',
    'Circhester_HotelIoniaEast': 'two houses NW and NE of the square',
    'CirchesterStadium_Mission_SecondField': 'Three rooms, the last in a sandstorm',
    'Spikemuth_PokemonCenter': 'CENTER by the way in; houses behind shutters',
    'Spikemuth_MarniesHome': "MARNIE and PIERS's own",
    'Wyndon_PokemonCenter': 'S CENTER second counter',
    'Wyndon_TradersHouse': 'in one of the houses on the E road',
    'Wyndon_NorthBank': 'NW bank',
    'Wyndon_StadiumHill_NorthCenter': 'N CENTER:',
}
# every gym is told once: (whose entry has the words, the words)
for _gym in ('Turffield', 'Hulbury', 'Motostoke', 'StowOnSide', 'Ballonlea', 'Circhester', 'Hammerlocke'):
    NAMED[_gym + 'Stadium_ChangingRoom'] = ('MOTOSTOKE', 'changing rooms')
    NAMED[_gym + 'Stadium_Pitch'] = ('EVERY GYM', 'stadium pitch')

# maps the notes do not name: [ours], and why they are there all the same
OURS = {
    'StowOnSide_PottersHouse': 'the notes give the town one home only, the taxi driver\'s; a second makes it a town where people live, and the old pots of its market come from here',
}

# one drawing in several palettes: the mines, and the common pitch of the stadiums
COLOUR = {
    'Mine': 'warm brown, dry, lantern light',
    'MineNo2': 'dark blue, wet, rainbow crystals',
    'TurffieldStadium_Pitch': 'grass green, harvest flags',
    'HulburyStadium_Pitch': 'sea blue, wave flags',
    'MotostokeStadium_Pitch': 'fire red, torches',
    'StowOnSideStadium_Pitch': 'orange on one half, violet on the other: BEA\'s and ALLISTER\'s',
    'BallonleaStadium_Pitch': 'pale pink with glitter',
    'CirchesterStadium_Pitch': 'ice white and grey-blue',
    'HammerlockeStadium_Pitch': 'dragon blue and gold',
    'Route9_Shore': 'grey strand under snow; frozen seaweed and sea thistle; crates, ropes, the shutter\'s lamp',
    'CirchesterBay': 'dark cold blue; no plant but frost and seaweed on black rocks; floes, towels and parasols on one beach',
}

FLY = ['Postwick', 'Wedgehurst', 'Motostoke', 'Turffield', 'Hulbury', 'Hammerlocke', 'StowOnSide', 'Ballonlea', 'Circhester', 'Spikemuth', 'Wyndon']

# more names the ground must set, for the story
SPOTS = {
    'Postwick': ['garden-court'], 'SlumberingWeald_Altar': ['altar'], 'Wedgehurst_Station': ['platform-gate'], 'MeetupSpot': ['camp-gear'],
    'MotostokeStadium_Pitch': ['ceremony'], 'Turffield': ['turf-giant'], 'Hulbury': ['lighthouse'], 'StowOnSide': ['mural'], 'Circhester': ['bath'], 'Spikemuth': ['stage'],
    'TowerSummit': ['storm'], 'EnergyPlant': ['dais'], 'HammerlockeStadium': ['vault-guide'], 'Wyndon': ['eric-one'], 'Wyndon_Park': ['eric-two'], 'Wyndon_NorthBank': ['eric-three'], 'Route3': ['hop-battle'], 'Hammerlocke_East': ['paula'], 'Hammerlocke_West_Vault_UpperHall': ['tapestries', 'mission-start'],
    'RoseTower_Lift': ['fight-one', 'fight-two', 'fight-three'], 'Route9': ['bike-man'], 'WyndonStadium': ['finals-desk'],
}

# why two maps touch on a side that the notes do not give, or give differently
SIDES = {
    ('Wedgehurst', 'Route2'): 'the notes: a stair N leaves the town, the route itself runs E',
    ('Route5', 'Route5_Viaduct'): 'one route in two maps, W to E',
    ('Circhester', 'Route9'): 'the notes: by the SE gate, then S to the sea',
    ('Route9_Shore', 'CirchesterBay'): 'the strand lies along the W edge of the bay',
}

HOLDS = {
    # the farm country
    'Postwick': ['the dirt lane from your house E to HOP\'s, bigger, with a battle court in its garden', 'the lane turns N at HOP\'s', 'ploughed and grazed fields between walls, six WOOLOO', 'a windmill, a barn with silo, haystacks',
                 'the wooden gate W, one gap in an unbroken wall', 'FLY lands before HOP\'s house', 'no finds'],
    'SlumberingWeald': ['the way in from the E gate, a wider clearing after ten steps', 'a FULL RESTORE hidden W of the clearing', 'the path N: first left to a MISTY SEED, then a fishing spot', 'grass with WEEZING far W, a MENTAL HERB behind it',
                        'a fallen trunk as a bridge NE to a TM and a hidden ELIXIR', 'a fork: right a SMOKE BALL, left to the glade', 'an islet SE with a LIFE ORB (L)', 'three rings of fog, each thicker'],
    'SlumberingWeald_Altar': ['a still pond on both sides of one causeway', 'a broken arch', 'a round altar with the sword and the shield, or without', 'room for two people and two wolves', 'nothing else: no grass, no finds'],
    'Route1': ['low walls and daisies on both sides', 'a lilac gate with WOOLOO behind it', 'two patches of grass, a POTION between them', '2 PARALYZE HEAL in the NE grass', 'HOP waits half way', 'the bridge into WEDGEHURST at the N end'],
    'Wedgehurst': ['the bridge over the stream S', 'cobbles climbing to the station', 'the laboratory with its purple roof, a RARE CANDY E of it', 'the CENTER N and the berry stall beside it', 'boutique, POKé DOLL in the bushes by it',
                   'a stair N with room for one YAMPER across it', 'a REVIVE hidden in a rock by the N way out', 'two houses with flower boxes'],
    'Route2': ['three terraces with stairs, the notice board at the first', 'the house of MAGNOLIA at the far E, a boathouse below it', '2 POTION on the N ledge, 3 POKé BALL on the ledge far E', 'REPEL in the grass E of the gate, a GREAT BALL W',
               'a TM behind the house, FRESH WATER by its flower pot', 'four trainers\' beats, grass between them', 'the lake shore along the whole E side'],
    'Route2_Lake': ['all of it over water (L)', 'an island in the middle with RARE CANDY and PP MAX', 'a MAX ETHER in the NW bushes, a PRISM SCALE by the reeds', 'the S third is the river that leaves the lake: a spit at its mouth with a PSYCHIC SEED', 'a small bridge half way down it with a WATER STONE, a CHOICE BAND at its end below the bridge'],
    'Route2_Lakeside': ['a shore of tall grass with the strongest POKéMON of the route', 'a sign', 'a hidden alcove far left with a TM', 'room for two trainers', 'a small beach to land on'],
    'MeetupSpot': ['a square of packed earth with flags', 'the half-timbered station house S with a stall of camping things', 'a red phone box, benches', 'a backpacker with 5 POKé DOLL', 'SONIA, HOP and the League\'s man, side by side', 'the N side quite open: nothing taller than a fence'],
    # MOTOSTOKE and the mine
    'Motostoke': ['the great steps from the S gate', 'the S CENTER, café, record shop, boutique, salon, uniform shop round one square', 'the station W', 'the gear lift in the middle of the cliff, 2 PARALYZE HEAL right of it',
                  'an alley W of the CENTER with a NUGGET', 'a hedged tree by the uniform shop with a REVIVAL HERB', 'the E gate, barred', 'two chimneys and a mill with a turning cog'],
    'Motostoke_Terrace': ['the stadium N with a fountain on each side: 3 BURN HEAL above the left, REPEL by the right', 'the inn W and the second CENTER beside it', 'the fire station, a boy before it who has lost his MINCCINO by the left-hand fountain', 'the W road out, one gap for League staff',
                          'a view down over the lower town from a rail', 'stairs SE to the canal', 'two bins with POKé BALLS', '3 GREAT BALL'],
    'Motostoke_Canal': ['a quay along black water', 'containers in rows with gaps between them: SILK SCARF, X ACCURACY, a TM', 'a crane', 'the tutor for STEEL BEAM at the end', 'a POKé DOLL on a bench', 'BLACK GLASSES in a corner'],
    'Route3': ['the road climbs W in four bends', 'a spur left: KAYLEIGH, a berry tree, a TM at its end with the view back', 'the postman\'s beat', 'BECCA\'s camp', 'HEAL BALL in the grass behind REI', 'the mine mouth NW and a woman who heals',
               'a ledge above the mouth with a TM: down from it, never up', 'SUPER POTION S of the mine'],
    'Mine': ['in at the S, E end; out at the N, W end', 'a side path back up: 3 GREAT BALL, then out on the ledge', 'rails with carts, lanterns, ore that shines', 'KEITH on the main way', 'a dead end W of GEORGIA with a TM', 'SANDRA, then RUSSEL before the HEAVY-DUTY BOOTS',
                  'BEDE two tiles before the N mouth, rock on both sides'],
    # wheat, turf, bridge, harbour
    'Route4': ['a large S field, the road across it, a N field with RHYS and a TM behind him', 'MOLLY\'s camp W with a berry tree', 'a smaller field W', 'a stream E, a SHARP BEAK by the water', 'RARE CANDY by the rock SE, an ETHER NW', 'NEST BALL, CLEANSE TAG and herbs in the corners of the terraces', 'wheat that hides people to the waist'],
    'Turffield': ['the hill W with the white giant, SONIA before it', 'standing stones in three places, each with a line of a riddle', 'streams with stone bridges; an island in one with a TM (L)', 'the CENTER at the way in, the flower shop, two houses', 'the stadium N, a TM E of its doors',
                  'a look-out with a rail over the whole town', 'a fountain on the hill with FRESH WATER, a LEAF STONE far W', 'the stone bridge E, the only way on'],
    'Route5': ['two people of the television at the W end', 'the NURSERY with its garden, a SHED SHELL behind its fence', 'a field with a berry tree', 'a camp', 'a slope up E to the bridge, and at its foot TEAM YELL round the man with the bicycle', 'a TM by the rock SE'],
    'Route5_Viaduct': ['the bridge along its whole length, parapets on both sides', 'HOP in the middle', 'feathers that fall on it', 'treetops, a lake and far hills below', 'grass after the bridge', 'the great arch E'],
    'Hulbury': ['the street with tram lines from the W arch to the harbour', 'the CENTER by the W way in, the station above', 'market stalls with a bargain and a swap', 'the stadium on piles, a dock under it with 5 NET BALL', 'the lighthouse NE with NESSA at the rail, a TM behind it',
                'the mouth of the second mine E', 'a great ship and her captain at the S quay, a SHELL BELL on the docks', 'the restaurant on the water'],
    'MineNo2': ['BEDE near the way in', 'a pool one can walk round, a deeper one behind GASTRODON (L) with a TM', 'FRANCIS, YVONNE, a pair of CARKOL that stand', 'a cart far left with finds', 'VINCENT before a TM', 'TEAM YELL and KABU at the far end, room for HOP at your side', 'crystals in the water'],
    'MotostokeOutskirts': ['earth at the mine, brick at the city', 'an AMULET COIN behind the sign at the mine', 'a rope along the S edge, the Wild Area far below it', 'a small bridge with feathers', '3 GREAT BALL, a PP UP', 'the city wall and its gate W'],
    # HAMMERLOCKE and W
    'Hammerlocke': ['the S gate with dragons\' heads, the drawbridge, a dry moat', 'one straight road N to the castle', 'the S CENTER beside the road', 'the castle\'s doors, three tiles, shut', 'open arches W and E', 'the castle fills the N third'],
    'Hammerlocke_West': ['the hopscotch square, 2 HYPER POTION beside it', 'café, boutique, salon, a SUPER REPEL behind a pillar', 'a court with a MUSCLE BAND', 'a bridge, the W CENTER, the W gate', 'the long stair N to the vault, a TM on it', 'steps where the pledge tutor sits', 'a garden corner with someone who wants to swap'],
    'Hammerlocke_East': ['three houses in a row, BRIAN\'s first', 'a quiet place in the NE where PAULA stands with an old letter', 'the E CENTER', 'the stone POKé BALL, a RARE CANDY behind it', 'steps NE to the station', 'the E gate, three tiles, a crowd in it', 'a yard E of the stadium with a NUGGET', 'WISE GLASSES in the NE corner'],
    'Route6': ['TEAM YELL round a sleeping SILICOBRA', 'the great pit with a fishing spot at the bottom', 'three ladders: right to the water, middle to the town, left to DIANE and a camp', 'CARA LISS and her machine up the W slope', 'a berry corner with RUTH', 'a TM down a side path, one by the tent',
               'a short tunnel', 'DIGLETT in stone W'],
    'StowOnSide': ['the way in SE over a bridge, the CENTER beside it', 'roofs in two heights with ladders: a TM, a METAL COAT, a swap on the far left', 'the bargain stall and the man who buys treasure', 'the seller of old pots', 'a stair to the stadium', 'the ruin with the mural NW', 'the path N right of the stadium, two tiles, a rope across',
                   'a ladder S to a ROCKY HELMET'],
    'GlimwoodTangle': ['one path with three forks between trees like walls', 'mushrooms at every fork, dark until touched', 'IMPIDIMP right of the red one', 'DEREK and a BRIGHT POWDER left of the T, a BIG ROOT right', 'ROBERT, JACQUELINE, JUDY with 2 HYPER POTION behind her', 'a ledge far left with LUMINOUS MOSS', 'a TM at the top left'],
    'Ballonlea': ['steps of logs from the S', 'a stream with planks', 'four crooked houses under mushrooms, the one in the NW a front only, with the man who gives TM78 before it', 'the CENTER, lit from inside', 'the stadium N like an old theatre', 'a TM by the green mushrooms E', 'no sun anywhere'],
    # HAMMERLOCKE E, up to the snow
    'Route7': ['the W bridge with HOP on it', 'the viaduct right across, its arch in the middle', 'MILA and BRUCE', 'a berry tree by the N way out', 'in the S another berry tree, and a hollow with a small bridge over it', 'grass on both sides of the road', 'TEAM YELL across the road E, three tiles'],
    'Route7_East': ['RENEE\'s camp on a shelf at the top', 'a TM near the tents', 'SAFETY GOGGLES down the hill by a bridge', 'the round mouth of the tunnel', 'tall grass'],
    'Route8': ['the ruins in four pits with ladders between them, golden grass on top', 'a pit where FALINKS drill, a KING\'S ROCK there', 'crates and brushes of the diggers', 'a TM up the W ladder', 'a ledge SE with a SHINY STONE', 'CRUSTLE before a TM', 'LISA\'s camp, a TERRAIN EXTENDER E of the tent', '3 HYPER POTION, 3 LUXURY BALL, a MAX REVIVE in the corners',
               'steps and a short tunnel N'],
    'Route8_SteamdriftWay': ['grass that turns white over ten rows', 'an arched bridge', 'steam from cracks on both sides', 'BOBBY', '2 STAR PIECE', 'the lights of CIRCHESTER above'],
    'Circhester': ['the bath in the middle, open to the sky, a TM E of it', 'the stadium N above the town', 'the CENTER at the S way in', 'two hotels, NW and NE', 'the steak house W, the salon far E', 'the stall with ice cream SE and a swap', 'a man who teaches DRACO METEOR', 'the SE gate under a drift, three tiles'],
    'Route9': ['a wooden bridge', 'ZOE', 'STEPHAN\'s camp with a RARE CANDY beside it', 'a nook NW that only the bike on the water reaches, a TM in it (L)', 'the shore with the man who makes bicycles float', 'deep snow with grass', 'ice at the water\'s edge', 'no way on without the bike'],
    'Route9_Shore': ['all along the water, landing places W', 'rocks and floes to steer round (L)', 'the bend SW to the tunnel', 'the shutter in the rock, two tiles', 'a strand with grass'],
    'CirchesterBay': ['open water with floes and rocks that make lanes (L)', 'a beach W with people in the sun, CARTER\'s beach N of it', 'an island in the middle with a MAX REVIVE', 'ZOOM LENS NW, PROTECTOR SE, a TM on the beach SW', 'a berry tree', 'a channel S with a PEARL STRING', 'a beach S to land on'],
    'OuterSpikemuth': ['a small beach N', 'the crooked signpost, crates', 'a fenced corner N with a SCOPE LENS', '3 DIRE HIT SE, a berry tree', 'the fence of scrap S with MARNIE before it', 'one loose sheet in it: the hidden way in'],
    'Spikemuth': ['one street under a roof, walked from W to E', 'at its W end the hidden way in, the CENTER beside it, and the great shutter to ROUTE 9 and the tunnel, three tiles', 'shops with their shutters down, posters of the leader', 'TEAM YELL in four places', 'a stall where the last stand has a swap', 'MAX REVIVE half way', 'at the E end the stage alone in its cage, a CHOICE SPECS S of it'],
    'Route9Tunnel': ['a road with a broken line, wide enough for a lorry', 'lamps, every second one dead', 'three mouths: shutter, shore, W', 'puddles', 'no grass'],
    # the capital
    'WhiteHillStation': ['the platform and the train', 'the sign with the number 10', 'the small shop, a window in the wall', 'a cart with 2 X ATTACK', 'tall grass in the snow, rocks', 'the rail where MARNIE, HOP or BEDE wait', 'the road N between two banks of snow'],
    'Route10': ['the notice board left, a big rock', 'a long strip of grass W', 'a sharp way down to a POWER HERB', 'TRISTAN\'s camp far left, a PP UP by the cliff W of it', 'the hill with three trainers', 'a hidden side path at the E wall near the top with a TM', 'MAX REVIVE SE, COMET SHARD NE', 'the wall and gate of WYNDON'],
    'Wyndon': ['the S gate', 'the fountain with the winged statue', 'the S CENTER top left', 'the W street: café, salon, boutique', 'the station and the monorail stop, two tiles', 'the E street N, ISAAC\'s house second on the left', 'an alley where ERIC hides [ours: which one]'],
    'Wyndon_Park': ['a hedge maze with a GRASSY SEED and a RARE CANDY, and ERIC\'s second hiding place [ours: here]', 'the Ferris wheel', 'a court with the tutor for the first partners', 'a small stair NE', 'the river along the E side'],
    'Wyndon_NorthBank': ['the canal S with two bridges', 'the hotel, ten tiles wide', 'a red phone box right of it with an AIR BALLOON, a bin left of the box with a MAX REVIVE', 'a manhole at the canal by the hotel with a BLACK SLUDGE', 'a square with benches and roses, a BIG NUGGET W of it', 'ERIC\'s third hiding place [ours: here]', 'lamps in two rows'],
    'Wyndon_StadiumHill': ['the wide stair to the stadium', 'the N CENTER', 'a car park with an X SPEED', 'food stalls and queues', 'the front of the stadium, half the width of the map'],
    'HammerlockeStadium': ['the desk: until RAIHAN\'s three double battles in the vault are won it sends you there and the challengers\' door stays shut', 'the guide to the vault', 'the lift with RAIHAN\'s people before it', 'pillars with dragons'],
    'RoseTower': ['the monorail stop S', 'clipped hedges in a pattern, finds in the corners', 'a sign with a TM behind it', 'pink tiles to the doors', 'the river on three sides'],
}
