"""The atlas of GALAR, first part: THE MAIN LAND (Part 1 of Plans/regions/GALAR.md). Read by atlas_make.py; the tools are in atlas_kit.py,
what each map must hold in atlas_holds.py. Places, people and what lies where come from the notes; sizes and how things lie in a map are ours.

North is up. The land lies in eight pieces, each on a planning grid of its own, tied together by doors, trains and lifts:
  1 POSTWICK - ROUTE 1 - WEDGEHURST - ROUTE 2     2 MEETUP SPOT (alone, waits for the Wild Area)
  3 the lower town of MOTOSTOKE (alone, waits)    4 the terrace of MOTOSTOKE - ROUTE 3
  5 ROUTE 4 - TURFFIELD - ROUTE 5 - HULBURY       6 HAMMERLOCKE with ROUTES 6 to 9 and all towns of the north
  7 WHITE HILL - ROUTE 10 - WYNDON                8 ROSE TOWER on its own bank"""
from atlas_kit import *

# ---------------------------------------------------------------- rooms that several places share

COMMON.update({
    'CENTER': (18, 11, 'building', drawn('Centre'), 'the counter with the shop beside it, and a red Rotomi machine in the corner'),
    'STATION': (22, 14, 'building', kalos('Station'), 'ticket gates under a big clock, the train behind them'),
    'BOUTIQUE': (14, 10, 'building', kalos('Boutique'), 'mannequins in the window and one long mirror'),
    'SALON': (12, 9, 'building', kalos('Boutique'), 'three chairs before three mirrors'),
    'BATTLE_CAFE': (16, 12, 'building', kalos('Cafe'), 'a cake counter, and a table pushed aside for a double battle'),
    'COTTAGE': (11, 9, 'house', drawn('Homes'), 'a stone cottage: hearth, kettle, a dog\'s basket'),
    'TIMBER_HOUSE': (12, 9, 'house', drawn('Homes'), 'a half-timbered room with a crooked beam and a stove'),
    'FLAT': (12, 9, 'house', drawn('Flats'), 'a city flat with a sofa and a telly'),
    'CLAY_HOUSE': (10, 9, 'house', drawn('Clayroom'), 'a cool clay room with rugs on the wall'),
    'UPSTAIRS': (10, 8, 'house', drawn('Homes'), 'a bedroom under the roof'),
    'HOTEL_ROOM': (12, 9, 'building', kalos('Hotel'), 'a bed, a desk and somebody else\'s luggage'),
    'STADIUM_LOBBY': (26, 16, 'building', drawn('Stadium'), 'a round desk, sponsors\' banners and the BALL GUY'),
    'CHANGING_ROOM': (14, 10, 'building', drawn('Stadium'), 'lockers and shirts with numbers, and the crowd heard through the wall'),
    'PITCH': (34, 26, 'building', drawn('Pitch'), 'a white-lined pitch 13 squares wide with singing stands on all four sides'),
})

# ---------------------------------------------------------------- 1 the farm country

out('Postwick', 'POSTWICK', 'town', 46, 34, drawn('Farmland'), 'WOOLOO behind stone walls, and a wooden gate to the wood that one of them keeps butting', (100, 200))
own('Postwick', 'POSTWICK', 'YourHome', 'house', 13, 10, drawn('Homes'), 'your mother in the kitchen, a suitcase from another land by the door')
up('Postwick_YourHome', 'POSTWICK', 'Bedroom', 'UPSTAIRS', 'your bedroom, the TV still showing LEON\'s match')
own('Postwick', 'POSTWICK', 'HopsHome', 'house', 17, 12, drawn('Flats'), 'a big family table under a wall of LEON\'s cups')
up('Postwick_HopsHome', 'POSTWICK', 'LeonsRoom', 'UPSTAIRS', 'LEON\'s caps on hooks, and later a CHARMANDER on the rug', look=drawn('Flats'))

out('SlumberingWeald', 'SLUMBERING WEALD', 'wild place', 64, 56, drawn('Weald'), 'blue fog between bare trunks that grows white as you go in and turns you round', (36, 182))
out('SlumberingWeald_Altar', 'SLUMBERING WEALD', 'wild place', 30, 24, drawn('AltarGlade'), 'a golden glade: a causeway over a still pond to a broken arch above a round altar', (50, 158))
grid('Postwick', 'left', 'SlumberingWeald', 214, 2)
grid('SlumberingWeald', 'up', 'SlumberingWeald_Altar', 63, 3, STONE)

out('Route1', 'ROUTE 1', 'route', 34, 46, drawn('Lanes'), 'a lane between low walls, and a lilac gate with WOOLOO looking over it', (106, 154))
grid('Postwick', 'up', 'Route1', 118, 3)

out('Wedgehurst', 'WEDGEHURST', 'town', 52, 34, drawn('Wedgehurst'), 'pink-grey cobbles climbing between flower boxes to a small brick station', (98, 120))
grid('Route1', 'up', 'Wedgehurst', 120, 3, STONE)
center('Wedgehurst', 'WEDGEHURST')
own('Wedgehurst', 'WEDGEHURST', 'Laboratory', 'building', 22, 15, drawn('Study'), 'bookcases to the ceiling round SONIA\'s desk, a YAMPER under it')
shared('Wedgehurst', 'WEDGEHURST', 'Boutique', 'BOUTIQUE')
own('Wedgehurst', 'WEDGEHURST', 'Station', 'building', 30, 16, kalos('Station'), 'three platforms: the line N, and two far lands behind their own gates')
shared('Wedgehurst', 'WEDGEHURST', 'WestHouse', 'COTTAGE')
shared('Wedgehurst', 'WEDGEHURST', 'SouthHouse', 'COTTAGE')

out('Route2', 'ROUTE 2', 'route', 60, 34, drawn('Lakeside'), 'terraces with a red-framed notice board, and conifers in three colours', (126, 86))
grid('Wedgehurst', 'up', 'Route2', 136, 3, STONE)
own('Route2', 'ROUTE 2', 'MagnoliasHouse', 'house', 18, 12, drawn('Study'), 'one big warm room: a tea table among a thousand books')
out('Route2_Lake', 'ROUTE 2', 'route', 48, 40, drawn('Lakeside'), 'a dark lake with an island in the middle, running out S in a river under a small bridge; only a floating bike goes there', (186, 80))
out('Route2_Lakeside', 'ROUTE 2', 'route', 36, 46, drawn('Lakeside'), 'a far shore nobody walks to: a sign, a hidden alcove, grass where the strongest of the route live', (198, 34))
grid('Route2', 'right', 'Route2_Lake', 98, 12, SEA)
grid('Route2_Lake', 'up', 'Route2_Lakeside', 206, 14, SEA)
shut('Route2', 'Route2_Lake', 'circhester', 'the lake wants the ROTOM BIKE that floats; the near shore stands on ROUTE 2 itself')

# ---------------------------------------------------------------- 2 the gate of the Wild Area

out('MeetupSpot', 'MEETUP SPOT', 'town', 34, 24, drawn('Meetup'), 'a square of packed earth and flags before a half-timbered station house, and beyond it nothing but wide green country', (0, 0))
shared('MeetupSpot', 'MEETUP SPOT', 'Station', 'STATION')

# ---------------------------------------------------------------- 3, 4 MOTOSTOKE

out('Motostoke', 'MOTOSTOKE', 'city', 56, 42, drawn('Motostoke'), 'a gear lift as big as a house, hauling people up the brick cliff in a cloud of steam', (0, 0))
center('Motostoke', 'MOTOSTOKE')
shared('Motostoke', 'MOTOSTOKE', 'Station', 'STATION')
shared('Motostoke', 'MOTOSTOKE', 'BattleCafe', 'BATTLE_CAFE', 'DWIGHT\'s cake counter, and a table pushed aside for a double battle')
own('Motostoke', 'MOTOSTOKE', 'RecordShop', 'building', 12, 9, drawn('Goods'), 'a wall of records, and a boy who listens to all of them')
shared('Motostoke', 'MOTOSTOKE', 'Boutique', 'BOUTIQUE')
shared('Motostoke', 'MOTOSTOKE', 'HairSalon', 'SALON')
own('Motostoke', 'MOTOSTOKE', 'UniformShop', 'building', 14, 10, drawn('Blooms'), 'the shirts of all the gyms on one long rail')
out('Motostoke_Terrace', 'MOTOSTOKE', 'city', 62, 40, drawn('MillTerrace'), 'the red stadium between two fountains, chimneys turning cogs behind it', (0, 0))
center('Motostoke_Terrace', 'MOTOSTOKE', 'WestCenter')
own('Motostoke_Terrace', 'MOTOSTOKE', 'BudewDropInn', 'building', 24, 15, drawn('Inns'), 'a statue of one hero with both sword and shield, and SONIA looking up at it')
own('Motostoke_Terrace_BudewDropInn', 'MOTOSTOKE', 'Rooms', 'building', 26, 12, kalos('Hotel'), 'a corridor of numbered doors with every challenger behind one')
door('Motostoke_Terrace_BudewDropInn_Rooms', 'far-left-room', room('Motostoke_Terrace_BudewDropInn_FarLeftRoom', 'MOTOSTOKE', 'HOTEL_ROOM', 'a guest who found a STAR PIECE and has no use for it'))
out('Motostoke_Canal', 'MOTOSTOKE', 'city', 30, 36, drawn('MillCanal'), 'containers stacked like a maze along a black canal', (2, 40))
grid('Motostoke_Terrace', 'down', 'Motostoke_Canal', 16, 3, FLAGS)
door('Motostoke', 'gear-lift', 'Motostoke_Terrace', 'gear-lift')

out('Route3', 'ROUTE 3', 'route', 62, 46, drawn('Downs'), 'a road climbing W out of the smoke, one spur with a berry tree looking back over all MOTOSTOKE', (-62, -4))
grid('Motostoke_Terrace', 'left', 'Route3', 18, 3, SETTS)

out('GalarMine', 'GALAR MINE', 'cave', 60, 44, drawn('Cave'), 'rails over timber props, lanterns swinging, and crystals of five colours in the wall')
door('Route3', 'mine-mouth', 'GalarMine', 'south-mouth')
door('Route3', 'ledge', 'GalarMine', 'ledge')
oneway('GalarMine', 'ledge', 'Route3', 'the ledge stands two steps above the road: one jumps down from it and cannot climb up')

# ---------------------------------------------------------------- 5 from the wheat to the sea

out('Route4', 'ROUTE 4', 'route', 48, 46, drawn('Wheat'), 'wheat in golden steps to the sky, whole people lost in it', (0, 0))
door('GalarMine', 'north-mouth', 'Route4', 'mine-mouth')

out('Turffield', 'TURFFIELD', 'town', 62, 44, drawn('Turffield'), 'a giant with its arms up, cut into the turf of the hill', (-8, -44))
grid('Route4', 'up', 'Turffield', 20, 3)
center('Turffield', 'TURFFIELD')
own('Turffield', 'TURFFIELD', 'FlowerShop', 'building', 13, 10, drawn('Blooms'), 'so many flowers that the counter is hard to find')
shared('Turffield', 'TURFFIELD', 'NorthHouse', 'COTTAGE')
shared('Turffield', 'TURFFIELD', 'RiverHouse', 'COTTAGE')
out('TurffieldStadium_Mission', 'TURFFIELD STADIUM', 'building', 36, 60, drawn('MissionFarm'), 'twenty WOOLOO to be herded up a walled field, and YAMPER that send them back')
stadium('Turffield', 'Turffield', 'TURFFIELD STADIUM', 'grass green: MILO under flags like a harvest home', 'milo', 'heirs', 'TurffieldStadium_Mission', 'TurffieldStadium_Mission', 'the WOOLOO are back in their field')

out('Route5', 'ROUTE 5', 'route', 66, 30, drawn('Nursery'), 'the NURSERY\'s garden wall with small faces looking over it', (54, -40))
grid('Turffield', 'right', 'Route5', -26, 3, STONE)
own('Route5', 'ROUTE 5', 'Nursery', 'building', 15, 11, drawn('Playroom'), 'a playroom, and a woman holding a baby TOXEL she cannot keep')
out('Route5_Viaduct', 'ROUTE 5', 'route', 54, 28, drawn('Viaduct'), 'a stone bridge over half the Wild Area, trees like moss far below', (120, -39))
grid('Route5', 'right', 'Route5_Viaduct', -27, 4, STONE)

out('Hulbury', 'HULBURY', 'town', 60, 46, drawn('Hulbury'), 'a street of tram lines falling to the harbour, a blue stadium standing in the sea on piles', (174, -50))
grid('Route5_Viaduct', 'right', 'Hulbury', -27, 3, COBBLE)
center('Hulbury', 'HULBURY')
shared('Hulbury', 'HULBURY', 'Station', 'STATION')
own('Hulbury', 'HULBURY', 'CaptainsTable', 'building', 20, 13, drawn('Tables'), 'a ship\'s dining room with a tank of fish, and ROSE\'s table by the window')
own('Hulbury', 'HULBURY', 'IncenseShop', 'building', 11, 9, drawn('Goods'), 'nine jars, each with its own thread of smoke')
own('Hulbury', 'HULBURY', 'HerbShop', 'building', 11, 9, drawn('Goods'), 'bitter bundles hanging from every beam')
shared('Hulbury', 'HULBURY', 'DeliveryHouse', 'TIMBER_HOUSE', 'a hungry household watching the clock for its hot dish')
out('HulburyStadium_Mission', 'HULBURY STADIUM', 'building', 40, 38, drawn('MissionPipes'), 'a maze of pipes and curtains of falling water, with red, yellow and blue valves')
stadium('Hulbury', 'Hulbury', 'HULBURY STADIUM', 'sea blue: NESSA, and the sea under the floor', 'nessa', 'giant1', 'HulburyStadium_Mission', 'HulburyStadium_Mission', 'the water is turned off')

out('GalarMineNo2', 'GALAR MINE NO. 2', 'cave', 62, 40, drawn('Cavewet'), 'black water lit from inside by rainbow crystals')
door('Hulbury', 'mine-mouth', 'GalarMineNo2', 'north-mouth')
out('MotostokeOutskirts', 'MOTOSTOKE OUTSKIRTS', 'route', 48, 20, drawn('Outskirts'), 'a rope between posts along the edge, and the Wild Area seen the whole way')
door('GalarMineNo2', 'west-mouth', 'MotostokeOutskirts', 'mine-mouth')
door('MotostokeOutskirts', 'motostoke-gate', 'Motostoke', 'east-gate')
out('MotostokeStadium_Mission', 'MOTOSTOKE STADIUM', 'building', 38, 36, drawn('MissionGrass'), 'a hall full of tall grass where trainers race you for the same VULPIX')
stadium('Motostoke_Terrace', 'Motostoke', 'MOTOSTOKE STADIUM', 'fire red: KABU between torches, and long before him the opening ceremony', 'kabu', 'giant2', 'MotostokeStadium_Mission', 'MotostokeStadium_Mission', 'the tall grass is mown')

# ---------------------------------------------------------------- 6 HAMMERLOCKE, and W to BALLONLEA

out('Hammerlocke', 'HAMMERLOCKE', 'city', 50, 46, drawn('Hammerlocke'), 'a castle that is a stadium, at the end of a straight road from the drawbridge', (46, 0))
out('Hammerlocke_West', 'HAMMERLOCKE', 'city', 46, 44, drawn('Hammerside'), 'a hopscotch chalked in a square under the old wall, a long stair to the vault above', (0, 0))
out('Hammerlocke_East', 'HAMMERLOCKE', 'city', 50, 44, drawn('Hammerside'), 'a POKé BALL carved in stone, and trains leaving over the roofs', (96, 0))
grid('Hammerlocke', 'left', 'Hammerlocke_West', 24, 4, COBBLE)
grid('Hammerlocke', 'right', 'Hammerlocke_East', 24, 4, COBBLE)
center('Hammerlocke', 'HAMMERLOCKE')
center('Hammerlocke_West', 'HAMMERLOCKE', 'WestCenter')
center('Hammerlocke_East', 'HAMMERLOCKE', 'EastCenter')
shared('Hammerlocke_West', 'HAMMERLOCKE', 'BattleCafe', 'BATTLE_CAFE', 'BERNARD\'s cake counter, and a table pushed aside for a double battle')
shared('Hammerlocke_West', 'HAMMERLOCKE', 'Boutique', 'BOUTIQUE')
shared('Hammerlocke_West', 'HAMMERLOCKE', 'HairSalon', 'SALON')
own('Hammerlocke_West', 'HAMMERLOCKE', 'Vault', 'building', 20, 20, drawn('Vault'), 'one tall treasure room, armour and crowns behind ropes')
own('Hammerlocke_West_Vault', 'HAMMERLOCKE', 'UpperHall', 'building', 30, 18, drawn('Vault'), 'four tapestries: two young heroes, falling stars, a black storm, a crown')
shared('Hammerlocke_East', 'HAMMERLOCKE', 'BriansHouse', 'FLAT', 'BRIAN, who will not let anyone out without a battle')
shared('Hammerlocke_East', 'HAMMERLOCKE', 'FriendsHouse', 'FLAT', 'a mother, a child and a woman, each with something for whoever is kind')
shared('Hammerlocke_East', 'HAMMERLOCKE', 'WeatherHouse', 'FLAT', 'a man with a rock for every weather, and one umbrella')
shared('Hammerlocke_East', 'HAMMERLOCKE', 'Station', 'STATION')

out('Route6', 'ROUTE 6', 'route', 66, 62, drawn('Canyon'), 'a red canyon with a pool at the bottom, and DIGLETT carved as tall as houses', (-66, -8))
grid('Hammerlocke_West', 'left', 'Route6', 20, 3, STONE)

out('StowOnSide', 'STOW-ON-SIDE', 'town', 62, 46, drawn('Stow'), 'a clay town of roofs and ladders, bunting over a market, and the great MURAL on its hill', (-76, -54))
door('Route6', 'tunnel-south', 'Route6', 'tunnel-north')        # the short tunnel of the notes, under the ledge up to the last flat
grid('Route6', 'up', 'StowOnSide', -36, 3, STONE)
center('StowOnSide', 'STOW-ON-SIDE')
shared('StowOnSide', 'STOW-ON-SIDE', 'TaxiDriversHouse', 'CLAY_HOUSE', 'a taxi driver at home, his CORVIKNIGHT\'s harness on the wall')
shared('StowOnSide', 'STOW-ON-SIDE', 'PottersHouse', 'CLAY_HOUSE', 'a room of cracked pots, one of them looking back')
out('StowOnSideStadium_Mission', 'STOW-ON-SIDE STADIUM', 'building', 34, 72, drawn('MissionCups'), 'you, in a spinning cup, sliding down a pinball table as big as a street')
stadium('StowOnSide', 'StowOnSide', 'STOW-ON-SIDE STADIUM', 'orange and violet: BEA or ALLISTER, half in shadow', 'stow', 'lab', 'StowOnSideStadium_Mission', 'StowOnSideStadium_Mission', 'the cups stand still')

out('GlimwoodTangle', 'GLIMWOOD TANGLE', 'wild place', 64, 56, drawn('Glimwood'), 'a wood as black as a cellar, where touching a mushroom lights the way in green, blue or pink', (-78, -110))
grid('StowOnSide', 'up', 'GlimwoodTangle', -28, 2)
out('Ballonlea', 'BALLONLEA', 'town', 50, 44, drawn('Ballonlea'), 'crooked houses in violet dusk under mushrooms bigger than they are', (-80, -154))
grid('GlimwoodTangle', 'up', 'Ballonlea', -58, 3, 'the lane turning violet')
center('Ballonlea', 'BALLONLEA')
shared('Ballonlea', 'BALLONLEA', 'FranksHouse', 'TIMBER_HOUSE', 'FRANK, very glad of a visitor')
shared('Ballonlea', 'BALLONLEA', 'SecondHouse', 'TIMBER_HOUSE', 'a woman with one machine to give, the one your last leader kept')
shared('Ballonlea', 'BALLONLEA', 'ElenasHouse', 'TIMBER_HOUSE', 'ELENA, who has seen POKéMON that chose not to grow')

out('BallonleaStadium_Mission', 'BALLONLEA STADIUM', 'building', 30, 40, drawn('Theatre'), 'a play in which you are the lead, and OPAL puts a question in the middle of the battle')
stadium('Ballonlea', 'Ballonlea', 'BALLONLEA STADIUM', 'pale pink: OPAL, who treats it as a stage', 'opal', 'giant4', 'BallonleaStadium_Mission', 'BallonleaStadium_Mission', 'the curtain is down')

# ---------------------------------------------------------------- 6 HAMMERLOCKE, E and N to the snow

out('Route7', 'ROUTE 7', 'route', 44, 36, drawn('Viaduct'), 'a viaduct with battlements marching over the grass, the road through its one great arch', (146, 6))
grid('Hammerlocke_East', 'right', 'Route7', 20, 3, STONE)
out('Route7_East', 'ROUTE 7', 'route', 32, 32, drawn('Viaduct'), 'a camp on a green shelf above the mouth of a road that nobody uses', (190, 8))
grid('Route7', 'right', 'Route7_East', 20, 3)
out('Route8', 'ROUTE 8', 'route', 68, 58, drawn('Digs'), 'a dead town of orange brick in its own pits, FALINKS drilling in one of them', (147, -52))
grid('Route7', 'up', 'Route8', 164, 3, STONE)
out('Route8_SteamdriftWay', 'ROUTE 8', 'route', 32, 44, drawn('Snow'), 'the first snow, and hot steam blowing across an arched bridge', (176, -96))
grid('Route8', 'up', 'Route8_SteamdriftWay', 188, 3, STONE)
out('Circhester', 'CIRCHESTER', 'town', 62, 48, drawn('Circhester'), 'a round bath the heroes made, steaming in the middle of the snow', (190, -144))
grid('Route8_SteamdriftWay', 'up', 'Circhester', 196, 4, SNOW)
center('Circhester', 'CIRCHESTER')
shared('Circhester', 'CIRCHESTER', 'FirstHouse', 'COTTAGE', 'a man who will not take his scarf off indoors')
own('Circhester', 'CIRCHESTER', 'HotelIoniaWest', 'building', 20, 13, drawn('Inns'), 'a quiet hall with a stove, and people who make games')
own('Circhester', 'CIRCHESTER', 'HotelIoniaEast', 'building', 24, 13, drawn('Inns'), 'the twin hall, with crumbs of berries on the carpet')
for house, n, what in (('West', 1, 'the game\'s DIRECTOR among his papers'), ('West', 2, 'MORIMOTO, waiting for a Champion'),
                       ('East', 2, 'HOWSES the detective among guests who all look guilty'), ('East', 3, 'a HIKER who screeches when he means to sing'),
                       ('East', 4, 'a musician who can cry whenever he likes')):
    door('Circhester_HotelIonia' + house, 'room-%d' % n, room('Circhester_HotelIonia%s_Room%d' % (house, n), 'CIRCHESTER', 'HOTEL_ROOM', what))
own('Circhester', 'CIRCHESTER', 'BobsYourUncle', 'building', 20, 13, drawn('Tables'), 'a steak house under an old tapestry of two sad heroes')
shared('Circhester', 'CIRCHESTER', 'Boutique', 'BOUTIQUE')
shared('Circhester', 'CIRCHESTER', 'HairSalon', 'SALON')
out('CirchesterStadium_Mission', 'CIRCHESTER STADIUM', 'building', 26, 26, drawn('MissionPits'), 'a white field with pits under the snow, and a rod that hums near them')
out('CirchesterStadium_Mission_SecondField', 'CIRCHESTER STADIUM', 'building', 30, 28, drawn('MissionPits'), 'the same field, narrower, with ice between the pits')
out('CirchesterStadium_Mission_Storm', 'CIRCHESTER STADIUM', 'building', 32, 30, drawn('MissionPits'), 'the last field in a storm: you hear the pits and cannot see your feet')
door('CirchesterStadium_Mission', 'finish', 'CirchesterStadium_Mission_SecondField', 'start')
door('CirchesterStadium_Mission_SecondField', 'finish', 'CirchesterStadium_Mission_Storm', 'start')
stadium('Circhester', 'Circhester', 'CIRCHESTER STADIUM', 'ice white: GORDIE or MELONY, breath smoking in the floodlights', 'circhester', 'giant5', 'CirchesterStadium_Mission', 'CirchesterStadium_Mission_Storm', 'the pits are boarded over')

out('Route9', 'ROUTE 9', 'route', 48, 34, drawn('Snow'), 'a snow road over a wooden bridge down to a cold beach where a man floats bicycles', (222, -96))
grid('Circhester', 'down', 'Route9', 236, 3, SNOW)
out('Route9_Shore', 'ROUTE 9', 'route', 26, 64, drawn('Icebay'), 'a narrow strand between cliff and ice, ending at a shutter in the rock', (216, -62))
grid('Route9', 'down', 'Route9_Shore', 226, 10, SEA)
out('CirchesterBay', 'CIRCHESTER BAY', 'coast', 72, 56, drawn('Icebay'), 'ice floes and black rocks, and one beach where people sunbathe all the same', (242, -62))
grid('Route9', 'down', 'CirchesterBay', 250, 14, SEA)
grid('Route9_Shore', 'right', 'CirchesterBay', -50, 20, SEA)
out('OuterSpikemuth', 'OUTER SPIKEMUTH', 'route', 34, 30, drawn('Outerspike'), 'a crooked signpost before a fence of scrap metal, MARNIE leaning on it', (270, -6))
grid('CirchesterBay', 'down', 'OuterSpikemuth', 278, 10, SEA)
out('Spikemuth', 'SPIKEMUTH', 'town', 78, 20, drawn('Spikemuth'), 'one dead arcade under a roof, neon in the puddles, a stage in a cage at its end')
door('OuterSpikemuth', 'hidden-way', 'Spikemuth', 'hidden-way')
center('Spikemuth', 'SPIKEMUTH')
own('Spikemuth', 'SPIKEMUTH', 'StoreRoom', 'building', 12, 9, drawn('Storeroom'), 'crates of posters, and two of TEAM YELL sitting on them')
shared('Spikemuth', 'SPIKEMUTH', 'MarniesHome', 'FLAT', 'two bedrooms, one very tidy and one full of amplifiers')
out('Route9Tunnel', 'ROUTE 9 TUNNEL', 'cave', 46, 14, drawn('Tunnel'), 'a round road tunnel, every second lamp dead')
door('Spikemuth', 'shutter', 'Route9Tunnel', 'shutter')
door('Route9_Shore', 'tunnel-mouth', 'Route9Tunnel', 'shore-mouth')
door('Route7_East', 'tunnel-mouth', 'Route9Tunnel', 'west-mouth')

# ---------------------------------------------------------------- HAMMERLOCKE STADIUM, what is under it and over it

out('HammerlockeStadium', 'HAMMERLOCKE STADIUM', 'building', 30, 20, drawn('Vault'), 'a castle hall for a lobby, dragons on the pillars, a lift with a guard')
stadium('Hammerlocke', 'Hammerlocke', 'HAMMERLOCKE STADIUM', 'dragon blue and gold: RAIHAN, taking a picture of himself', 'raihan', 'giant6', None, None, 'RAIHAN has gone up to WYNDON')
out('EnergyPlant', 'ENERGY PLANT', 'building', 34, 30, drawn('Plant'), 'red light pulsing up through glass tubes round a dark dais')
door('HammerlockeStadium', 'lift', 'EnergyPlant', 'lift')
out('TowerSummit', 'TOWER SUMMIT', 'building', 30, 28, drawn('Summit'), 'a round roof with a broken wall, and a red storm turning over it')
door('EnergyPlant', 'summit-lift', 'TowerSummit', 'lift')

# ---------------------------------------------------------------- 7 the capital

out('WhiteHillStation', 'WHITE HILL STATION', 'town', 34, 24, drawn('Whitehill'), 'a brick station deep in snow with a "10" on its sign, blizzard over blue frosted grass', (6, 76))
out('Route10', 'ROUTE 10', 'route', 48, 76, drawn('Wyndonwall'), 'a long white climb with the lights of WYNDON growing at the top', (0, 0))
grid('WhiteHillStation', 'up', 'Route10', 20, 3, SNOW)
out('Wyndon', 'WYNDON', 'city', 62, 46, drawn('Wyndon'), 'red brick and spires round a fountain with a winged statue, a monorail overhead', (-8, -46))
grid('Route10', 'up', 'Wyndon', 20, 3, STONE)
center('Wyndon', 'WYNDON')
shared('Wyndon', 'WYNDON', 'BattleCafe', 'BATTLE_CAFE', 'RICHARD\'s cake counter, and the hardest double battle of the three')
shared('Wyndon', 'WYNDON', 'HairSalon', 'SALON')
shared('Wyndon', 'WYNDON', 'Boutique', 'BOUTIQUE')
shared('Wyndon', 'WYNDON', 'Station', 'STATION')
shared('Wyndon', 'WYNDON', 'IsaacsHouse', 'FLAT', 'ISAAC\'s fridge, fan and lawn mower, all of them ROTOM')
shared('Wyndon', 'WYNDON', 'TradersHouse', 'FLAT', 'someone who would swap a DURALUDON')
out('Wyndon_Park', 'WYNDON', 'city', 44, 46, drawn('Wyndonpark'), 'a hedge maze under a slow Ferris wheel', (54, -46))
grid('Wyndon', 'right', 'Wyndon_Park', -26, 4, COBBLE)
out('Wyndon_NorthBank', 'WYNDON', 'city', 52, 36, drawn('Wyndonpark'), 'two bridges over a canal to a grand hotel like a palace', (-4, -82))
grid('Wyndon', 'up', 'Wyndon_NorthBank', 16, 5, COBBLE)
own('Wyndon_NorthBank', 'WYNDON', 'RoseOfTheRondelands', 'building', 28, 18, drawn('Rondelands'), 'a hall of carpets and roses where the challengers meet for the last time')
own('Wyndon_NorthBank_RoseOfTheRondelands', 'WYNDON', 'Rooms', 'building', 26, 12, kalos('Hotel'), 'a corridor with thick carpet; your room, and the others\'')
out('Wyndon_StadiumHill', 'WYNDON', 'city', 46, 38, drawn('Wyndonhill'), 'the biggest stadium of all, pink and gold at the top of its own stairs', (56, -84))
grid('Wyndon_Park', 'up', 'Wyndon_StadiumHill', 72, 5, COBBLE)
center('Wyndon_StadiumHill', 'WYNDON', 'NorthCenter')

out('WyndonStadium', 'WYNDON STADIUM', 'building', 34, 20, drawn('League'), 'six great screens over a round desk, balconies full of people')
door('Wyndon_StadiumHill', 'stadium-door', 'WyndonStadium')
door('WyndonStadium', 'changing-door', room('WyndonStadium_ChangingRoom', 'WYNDON STADIUM', 'CHANGING_ROOM', look=drawn('StadiumWyndon')))
out('WyndonStadium_Pitch', 'WYNDON STADIUM', 'building', 40, 32, drawn('PitchWyndon'), 'pink and gold light, a wall of voices, and one other person')
door('WyndonStadium_ChangingRoom', 'field-door', 'WyndonStadium_Pitch', 'tunnel')

out('RoseTower', 'ROSE TOWER', 'city', 40, 32, drawn('Rosetower'), 'pink tiles between clipped hedges, and a black tower that leans over you')
own('RoseTower', 'ROSE TOWER', 'Hall', 'building', 30, 18, drawn('Rosehall'), 'a flower bed glowing in a hall with all its lights off')
own('RoseTower_Hall', 'ROSE TOWER', 'LiftHall', 'building', 18, 14, drawn('Rosehall'), 'three lifts and too many men in suits')
out('RoseTower_Lift', 'ROSE TOWER', 'building', 15, 15, drawn('Roselift'), 'a glass lift climbing the night while you fight in it, two against two')
door('RoseTower_Hall_LiftHall', 'lift', 'RoseTower_Lift')
out('RoseTower_Roof', 'ROSE TOWER', 'building', 30, 26, drawn('Roselift'), 'blue glass under the stars, OLEANA between you and the door')
door('RoseTower_Lift', 'top', 'RoseTower_Roof', 'lift')
out('BattleTower', 'BATTLE TOWER', 'building', 24, 20, drawn('Roselift'), 'a square of light high over WYNDON where the winner stays')
door('RoseTower_Hall_LiftHall', 'battle-lift', 'BattleTower', 'lift')

# ---------------------------------------------------------------- trains, the monorail, the ship

STOPS = [('Hulbury', None), ('Wedgehurst', None), ('MeetupSpot', 'letters'), ('Motostoke', 'letters'), ('Hammerlocke_East', 'kabu'), ('Wyndon', 'raihan')]
VISIT = {'Hammerlocke_East': 'Hammerlocke_East', 'Wyndon': 'Wyndon'}     # no ticket before you have walked in; the other stops are sold with the letter
for i, (b, step) in enumerate(STOPS):
    for a, _ in STOPS[:i]:
        link('train', a + '_Station', 'platform', b + '_Station', 'platform', step, 'the clerk at the gate names only the places he may sell yet', visit=VISIT.get(b))
link('train', 'Hammerlocke_East_Station', 'north-platform', 'WhiteHillStation', 'platform', 'raihan', 'the N line stops in the snow the first time; this is how WYNDON is first reached')
link('monorail', 'Wyndon', 'monorail', 'RoseTower', 'monorail', 'semis', 'a car that glides over the river')
link('ship', 'Hulbury', 'ship', None, 'the pier', None, 'S.S. ANNE: how a player comes to GALAR and leaves it; her captain stands on the quay')

# ---------------------------------------------------------------- what waits for the second part

wait('rolling-fields', 'MeetupSpot', 'ROLLING FIELDS', None, 'wide open: the first look at the Wild Area', side='up', lo=9, width=16, road=TURF)
wait('axewell', 'Motostoke', 'EAST LAKE AXEWELL', None, 'the great steps down from the S gate', side='down', lo=24, width=6, road=STONE)
wait('hills', 'Hammerlocke', 'HAMMERLOCKE HILLS', 'kabu', 'the S gate of the city, with dragons\' heads, a portcullis and a drawbridge', spot='south-gate', far='hammerlocke-gate')
wait('armor', 'Wedgehurst_Station', 'ARMOR STATION', 'hop', 'the Isle\'s own platform, behind its own gate', kind='train', spot='armor-platform', far='platform')
wait('tundra', 'Wedgehurst_Station', 'CROWN TUNDRA STATION', 'mustard2', 'the Tundra\'s own platform, behind its own gate', kind='train', spot='tundra-platform', far='platform')

# ---------------------------------------------------------------- choke points

GATE = 'the wooden gate W of POSTWICK'
neck('starter', 'Postwick', 'SlumberingWeald', GATE + ': a WOOLOO butts at it, and HOP\'s family keeps you back until you have won your first battle')
neck('wood', 'Wedgehurst', 'Route2', 'SONIA\'s YAMPER lies across the foot of the stair N until you are back from the wood')
neck('letters', 'Wedgehurst_Station', None, 'the ticket gate: no letter of endorsement, no train N. HULBURY\'s clerk asks for the same letter', width=2)
neck('ceremony', 'Motostoke_Terrace', 'Route3', 'League staff across the W road until the opening ceremony is over')
neck('bede', 'GalarMine', 'north-mouth', 'BEDE stands in the N mouth and wants his battle', width=2)
neck('milo', 'Turffield', 'Route5', 'League staff with a barrier on the stone bridge E of town', 'bridge', 2)
neck('milo', 'Route5_Viaduct', 'Hulbury', 'the same barrier under HULBURY\'s arch, for those who came by train', 'arch')
neck('milo', 'Hulbury', 'stadium-door', 'the blue stadium takes no challenger without the GRASS BADGE', 'stadium', 2)
neck('nessa', 'Hulbury', 'mine-mouth', 'TEAM YELL sits in the mouth of the second mine', 'mine', 2)
neck('nessa', 'Motostoke', 'east-gate', 'the E gate is barred: nobody goes out over the OUTSKIRTS either', 'gate', 2)
neck('mine2', 'MotostokeStadium', 'changing-door', 'the challengers\' door is locked; KABU has the card and is training in the second mine', width=1)
neck('kabu', 'Hammerlocke', 'south-gate', 'the guard under the dragons\' heads lets only the holder of three badges into the city', 'gate', 3)
neck('stow', 'StowOnSide', 'GlimwoodTangle', 'a steward and a rope across the path into the black wood')
neck('opal', 'Hammerlocke_East', 'Route7', 'a crowd under the E gate, wall to wall')
neck('circhester', 'Circhester', 'Route9', 'a snowdrift as high as the SE gate; it is dug out for whoever wins here')
neck('piers', 'Spikemuth', 'shutter', 'the great shutter: PIERS alone has the key', 'shutter', 3)
neck('piers', 'Route9_Shore', 'tunnel-mouth', 'the same shutter, seen from the shore', 'shore', 2)
neck('piers', 'Route7', 'Route7_East', 'TEAM YELL across the road to the tunnel', 'yell')
neck('piers', 'Hammerlocke', 'stadium-door', 'the castle\'s doors stay shut until seven badges are won', 'castle', 3)
neck('raihan', 'Hammerlocke_East_Station', None, 'the gate of the N platform: eight badges, or no train to the capital', width=2)
neck('semis', 'Wyndon', None, 'the monorail stands still, and a man in a suit stands before it', width=2)
neck('oleana', 'WyndonStadium_ChangingRoom', 'field-door', 'the door to the pitch is locked: no finals while the CHAIRMAN keeps LEON', 'pitch', 1, again='semis')
neck('finals', 'SlumberingWeald', 'SlumberingWeald_Altar', 'the fog turns you round before the glade')
neck('finals', 'Postwick', 'SlumberingWeald', GATE + ', nailed up after what you two did', 'gate', again='wood')
neck('swords', 'HammerlockeStadium', 'lift', 'RAIHAN\'s people before the lift, until the sword and shield are in your bag', width=2)
neck('rose', 'EnergyPlant', 'summit-lift', 'ROSE himself, before the second lift', width=2)
neck('eternatus', 'WyndonStadium_ChangingRoom', 'field-door', 'the pitch is closed until the match with LEON is called', 'match', 1, again='finals')
neck('leon', 'Postwick', 'SlumberingWeald', GATE + ' is barred once more, and HOP has the key', 'key', again='eternatus')
neck('giant3', 'Wedgehurst', 'laboratory-door', 'the door is locked, with SONIA inside', width=1, again='giant2')
neck('giant7', 'EnergyPlant', 'summit-lift', 'the lift to the roof is locked: the brothers are up there', None, 2, again='leon')
neck('wolf', 'SlumberingWeald', 'SlumberingWeald_Altar', 'the other wolf\'s fog lies before the glade', 'fog', again='giant1')
# hours when the way back is shut behind the player and the script has to bring him out
lets_out('SlumberingWeald', 'wood', 'Postwick', 'LEON finds you both in the fog and brings you home; behind you the gate is nailed up until the Darkest Day')
lets_out('WyndonStadium_Pitch', 'semis', 'WyndonStadium', 'after the matches the scene goes on in the lobby; the door to the pitch is locked while LEON is missing')
lets_out('WyndonStadium_Pitch', 'finals', 'WyndonStadium', 'the screens go red in the middle of the finals and everybody is sent out of the pitch')
neck('hop', 'Wedgehurst_Station', None, 'a SLOWPOKE sits in the Isle platform\'s ticket gate until you hold the ARMOR PASS', 'armor', 1)
neck('mustard2', 'Wedgehurst_Station', None, 'the Tundra\'s ticket gate: no pass, no train', 'tundra', 1)
neck('leon', 'RoseTower_Hall_LiftHall', 'battle-lift', 'men in suits before the middle lift; later its door is dark, until LEON turns the tower into the BATTLE TOWER and the hall gets two counters and red and blue sofas', 'battle', 1)

# ---------------------------------------------------------------- places

LIST = {
    'Towns and cities': ['POSTWICK', 'WEDGEHURST', 'MOTOSTOKE', 'TURFFIELD', 'HULBURY', 'HAMMERLOCKE', 'STOW-ON-SIDE', 'BALLONLEA', 'CIRCHESTER', 'SPIKEMUTH', 'WYNDON'],
    'Routes': ['ROUTE %d' % n for n in range(1, 11)] + ['ROUTE 9 TUNNEL'],
    'Caves, woods': ['SLUMBERING WEALD', 'GALAR MINE', 'GALAR MINE NO. 2', 'GLIMWOOD TANGLE', 'MOTOSTOKE OUTSKIRTS'],
    'Buildings of note': ['MEETUP SPOT', 'WHITE HILL STATION', 'WYNDON STADIUM', 'ROSE TOWER', 'BATTLE TOWER', 'ENERGY PLANT', 'TOWER SUMMIT'],
    'Stadiums': [t + ' STADIUM' for t in ('TURFFIELD', 'HULBURY', 'MOTOSTOKE', 'STOW-ON-SIDE', 'BALLONLEA', 'CIRCHESTER', 'HAMMERLOCKE')],
    'More': ['CIRCHESTER BAY', 'OUTER SPIKEMUTH'],
}
HEADINGS = ('# Part 1',)         # the parts of the notes whose every heading must have a place
ALIAS = {
    'ROUTE 8 and STEAMDRIFT WAY': ['ROUTE 8'],
    'ROUTE 9, CIRCHESTER BAY and OUTER SPIKEMUTH': ['ROUTE 9', 'CIRCHESTER BAY', 'OUTER SPIKEMUTH'],
    'ROUTE 10 and WHITE HILL STATION': ['ROUTE 10', 'WHITE HILL STATION'],
    'ROSE TOWER, later the BATTLE TOWER': ['ROSE TOWER', 'BATTLE TOWER'],
    'The ENERGY PLANT and TOWER SUMMIT': ['ENERGY PLANT', 'TOWER SUMMIT'],
}
LEFT_OUT = {'The shop every CENTER has': 'a list of goods, not a place'}
WITHIN = {
    'STEAMDRIFT WAY': 'the map GalarRoute8_SteamdriftWay of ROUTE 8',
    'the LAKE and the LAKESIDE of ROUTE 2': 'two maps of ROUTE 2',
    'the berry grocer (WEDGEHURST), the BARGAIN SHOP, the treasure buyer and the ANTIQUE SELLER (STOW-ON-SIDE), the ice cream (CIRCHESTER), the market (HULBURY)': 'stalls in the open, no rooms',
    'the fire station of MOTOSTOKE, HULBURY\'s lighthouse, POSTWICK\'s windmill and barn, ROUTE 2\'s boathouse, the shuttered houses of SPIKEMUTH': 'outsides without a room: the notes give their insides no use',
    'HAMMERLOCKE\'s Gym Mission': 'the upper hall of the vault, not a room of the stadium. No neck stands for it, because hall and pitch belong to the one step `raihan`: the script holds the door `changing-door` '
                                  'in the lobby of HAMMERLOCKE STADIUM until the three double battles in the upper hall are won, and the desk sends you there',
    'the small shop of WHITE HILL STATION': 'a window in the brick of the platform where one is served from outside, no room: the station is told as 1x1',
    'the shore of ROUTE 9 between the snow road and the tunnel': 'the map GalarRoute9_Shore of ROUTE 9, cut out so that CIRCHESTER BAY can stay one sheet of water',
    'BALLONLEA\'s house in the NW': 'a front without a room: the man who gives TM78 stands before it, and the notes give its inside no use',
    'SPIKEMUTH\'s Gym Mission and its pitch': 'the street itself, and the stage at its end; there is no stadium',
    'the opening ceremony': 'the pitch of MOTOSTOKE STADIUM, where the script walks you in and out; the challengers\' door stays locked',
}
# the place of ../chokes.json for maps whose atlas place is not one of its names; the longest beginning wins
PLACE_OF = {
    'SlumberingWeald_Altar': 'SLUMBERING WEALD, the altar', 'Route2_Lake': 'ROUTE 2, the lake and the LAKESIDE', 'Route2_Lakeside': 'ROUTE 2, the lake and the LAKESIDE',
    'TurffieldStadium': 'TURFFIELD', 'StowOnSideStadium': 'STOW-ON-SIDE', 'BallonleaStadium': 'BALLONLEA', 'CirchesterStadium': 'CIRCHESTER',
}
EXACT = {'MotostokeStadium': 'MOTOSTOKE'}      # the same for one map alone: the lobby is open to everybody, the choke is the door inside
# places of ../chokes.json that are an old map in a new hour: the ground is shut again before they open
STATES = {
    'SLUMBERING WEALD, after the League': 'SlumberingWeald_Altar', 'SLUMBERING WEALD, the other wolf': 'SlumberingWeald_Altar',
    'WEDGEHURST laboratory, the break-in': 'Wedgehurst_Laboratory', 'WYNDON STADIUM, the finals': 'WyndonStadium_Pitch', 'WYNDON STADIUM, LEON\'s match': 'WyndonStadium_Pitch',
    'TOWER SUMMIT, the brothers': 'TowerSummit',
}
STATES.update({t + ' STADIUM, the giant': n + 'Stadium_Pitch' for t, n in (
    ('TURFFIELD', 'Turffield'), ('HULBURY', 'Hulbury'), ('MOTOSTOKE', 'Motostoke'), ('STOW-ON-SIDE', 'StowOnSide'), ('BALLONLEA', 'Ballonlea'), ('CIRCHESTER', 'Circhester'),
    ('HAMMERLOCKE', 'Hammerlocke'))})
OVER = {}                        # {(place, place): why} roads of ../chokes.json that no way on the ground makes
LATE = {'Route7_East': 'piers'}  # maps that open later than the rest of their place
START = 'Hulbury'
GOALS = {
    'starter': ['Wedgehurst'], 'wood': ['SlumberingWeald'], 'letters': ['Route2_MagnoliasHouse'], 'ceremony': ['MotostokeStadium', 'Motostoke_Terrace_BudewDropInn'], 'bede': ['Mine'],
    'milo': ['TurffieldStadium_Pitch'], 'nessa': ['HulburyStadium_Pitch'], 'mine2': ['MineNo2'], 'kabu': ['MotostokeStadium_Pitch'], 'stow': ['StowOnSideStadium_Pitch'],
    'opal': ['BallonleaStadium_Pitch'], 'circhester': ['CirchesterStadium_Pitch'], 'piers': ['Spikemuth'], 'raihan': ['Hammerlocke_West_Vault_UpperHall', 'HammerlockeStadium_Pitch'],
    'semis': ['WyndonStadium_Pitch'], 'oleana': ['RoseTower_Roof'], 'finals': ['WyndonStadium_Pitch'], 'swords': ['SlumberingWeald_Altar'], 'rose': ['EnergyPlant'], 'eternatus': ['TowerSummit'],
    'leon': ['WyndonStadium_Pitch'], 'heirs': ['SlumberingWeald_Altar'], 'giant1': ['TurffieldStadium_Pitch'], 'giant2': ['HulburyStadium_Pitch'], 'giant3': ['MotostokeStadium_Pitch'],
    'lab': ['Wedgehurst_Laboratory'], 'giant4': ['StowOnSideStadium_Pitch'], 'giant5': ['BallonleaStadium_Pitch'], 'giant6': ['CirchesterStadium_Pitch'], 'giant7': ['HammerlockeStadium_Pitch'],
    'wolf': ['TowerSummit'], 'hop': ['SlumberingWeald_Altar'],
}
BATCHES = [
    ('main-01', ['POSTWICK', 'ROUTE 1', 'SLUMBERING WEALD']),
    ('main-02', ['WEDGEHURST', 'ROUTE 2', 'MEETUP SPOT']),
    ('main-03', ['MOTOSTOKE']),
    ('main-04', ['ROUTE 3', 'GALAR MINE', 'ROUTE 4']),
    ('main-05', ['TURFFIELD', 'TURFFIELD STADIUM', 'ROUTE 5']),
    ('main-06', ['HULBURY', 'HULBURY STADIUM']),
    ('main-07', ['GALAR MINE NO. 2', 'MOTOSTOKE OUTSKIRTS', 'MOTOSTOKE STADIUM']),
    ('main-08', ['HAMMERLOCKE']),
    ('main-09', ['ROUTE 6', 'STOW-ON-SIDE', 'STOW-ON-SIDE STADIUM']),
    ('main-10', ['GLIMWOOD TANGLE', 'BALLONLEA', 'BALLONLEA STADIUM']),
    ('main-11', ['ROUTE 7', 'ROUTE 8']),
    ('main-12', ['CIRCHESTER', 'CIRCHESTER STADIUM']),
    ('main-13', ['ROUTE 9', 'CIRCHESTER BAY', 'OUTER SPIKEMUTH', 'SPIKEMUTH', 'ROUTE 9 TUNNEL']),
    ('main-14', ['HAMMERLOCKE STADIUM', 'ENERGY PLANT', 'TOWER SUMMIT', 'WHITE HILL STATION', 'ROUTE 10']),
    ('main-15', ['WYNDON', 'WYNDON STADIUM']),
    ('main-16', ['ROSE TOWER', 'BATTLE TOWER']),
]
