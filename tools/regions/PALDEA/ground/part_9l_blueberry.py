"""The atlas of PALDEA, twenty-first part: the BLUEBERRY ACADEMY, a deck in the open sea and a school under it, and the TERARIUM: one dome, four climates in four quarters,
a plaza in the middle. The dome lies on the grid as it is; its glass is the edge of every map, and a wall of steel and glass stands where two climates meet."""
from atlas_kit import *

B, T = 'BLUEBERRY ACADEMY', 'TERARIUM'
LANDS = [B, T]
OX, OY = 900, 200
g = lambda x, y: (OX + x, OY + y)
DECK, HALL = 'Blueberry Academy, deck', 'Blueberry Academy, entrance hall'

out('BlueberryDeck', B, 'field', 30, 22, 'Bluedeck', 'steel, gulls, and sea on every side', at=g(240, 60), shape='a round steel deck in the sea, a lift house in its middle, a pier S', places=[DECK])
out('SavannaNorth', T, 'field', 80, 30, 'Savanna', 'yellow grass, and a sky that is a lamp', at=g(120, 70), shape='a valley between two curved cliffs, a swamp E', places=['Savanna Biome'])
out('SavannaSouth', T, 'field', 100, 40, 'Savanna', 'flat trees, and the gate of the school in the glass', at=g(100, 100), shape='three swamps, stacks of rock W, a plaza W of the middle, the gate SE', places=['Savanna Biome'])
out('CoastalNorth', T, 'field', 100, 40, 'Terracoast', 'a beach with a wall behind the sea', at=g(100, 0), shape='a long island W, another E, shallow sea between and a bar of sand', places=['Coastal Biome'])
out('CoastalSouth', T, 'field', 80, 30, 'Terracoast', 'a lake as clear as the glass over it', at=g(120, 40), shape='a lake in a bowl of cliffs, palms, a way round it', places=['Coastal Biome'])
out('TerariumPlaza', T, 'field', 40, 60, 'Teraplaza', 'a crystal as big as a house hangs over everything', at=g(80, 40), shape='a round court on white steps, a ramp to each corner', places=['Central Plaza'])
out('CanyonNorth', T, 'field', 80, 30, 'Terracanyon', 'black stone N, red stone S', at=g(0, 70), shape='a river gorge W to E with one bridge of rock', places=['Canyon Biome'])
out('CanyonSouth', T, 'field', 100, 40, 'Terracanyon', 'a round green hill between red walls', at=g(0, 100), shape='water W with the plaza on an island, a raised round lawn in the middle, mesas E', places=['Canyon Biome'])
out('PolarNorth', T, 'field', 100, 40, 'Terrapolar', 'a cold sea under a painted sky', at=g(0, 0), shape='a sea with ice islands in the middle, a shore round it', places=['Polar Biome'])
out('PolarSouth', T, 'field', 80, 30, 'Terrapolar', 'a round mountain of snow', at=g(0, 40), shape='a mountain in three rings W, a valley E', places=['Polar Biome'])
out('TorchlitUpper', T, 'cave', 50, 40, 'Torchlit', 'torches nobody lit', shape='a maze of halls round a stair', places=['Torchlit Labyrinth'])
out('TorchlitLower', T, 'cave', 50, 50, 'Torchlit', 'four square stones and a crack overhead', shape='four pillars in a hall, a water path E, a way out S', places=['Torchlit Labyrinth'])
out('ChargestoneUpper', T, 'cave', 50, 40, 'Chargestone', 'stones as big as houses that hum', shape='one great stone in the middle, a way round it on both sides', places=['Chargestone Cavern'])
out('ChargestoneLower', T, 'cave', 50, 40, 'Chargestone', 'sparks in the dark', shape='three rooms on a bent corridor', places=['Chargestone Cavern'])

X, Y = OX, OY
grid('PolarNorth', 'right', 'CoastalNorth', Y + 12, 3, EARTH)
neck('amarys', 'CoastalNorth', 'PolarNorth', 'the shutter to the cold: three seals', more='coast', width=3)
grid('PolarNorth', 'down', 'PolarSouth', X + 60, 6, EARTH)
grid('CoastalNorth', 'down', 'CoastalSouth', X + 150, 6, SAND)
grid('PolarSouth', 'right', 'TerariumPlaza', Y + 52, 3, EARTH)
neck('amarys', 'TerariumPlaza', 'PolarSouth', 'the same shutter on the NW ramp', more='ramp', width=3)
grid('CoastalSouth', 'left', 'TerariumPlaza', Y + 52, 3, EARTH)
neck('lacey2', 'CoastalSouth', 'TerariumPlaza', 'the shutter of the NE ramp: two seals', width=3)
grid('CanyonNorth', 'right', 'TerariumPlaza', Y + 84, 3, EARTH)
neck('carmine3', 'TerariumPlaza', 'CanyonNorth', 'two club pupils keep the SW ramp', width=3)
grid('SavannaNorth', 'left', 'TerariumPlaza', Y + 84, 3, EARTH)
neck('lacey2', 'SavannaNorth', 'TerariumPlaza', 'the same shutter on the SE ramp', more='ramp', width=3)
grid('PolarSouth', 'down', 'CanyonNorth', X + 50, 3, EARTH)
neck('amarys', 'CanyonNorth', 'PolarSouth', 'the same shutter in the seam', more='seam', width=3)
grid('CoastalSouth', 'down', 'SavannaNorth', X + 170, 3, EARTH)
neck('crispin', 'SavannaNorth', 'CoastalSouth', 'the shutter to the coast: one seal', width=3)
grid('CanyonNorth', 'down', 'CanyonSouth', X + 30, 6, EARTH)
grid('SavannaNorth', 'down', 'SavannaSouth', X + 150, 6, EARTH)
grid('CanyonSouth', 'right', 'SavannaSouth', Y + 116, 3, EARTH)
neck('carmine3', 'SavannaSouth', 'CanyonSouth', 'two club pupils before the gateway', more='west', width=3)
for a, b in (('PolarNorth', 'TerariumPlaza'), ('CoastalNorth', 'TerariumPlaza'), ('CanyonSouth', 'TerariumPlaza'), ('SavannaSouth', 'TerariumPlaza')):
    seam(a, b, 'glass and steel')

link('ship', 'CaboPoco', 'captain', 'BlueberryDeck', 'captain', 'muramasa', 'CYRANO\'s call puts a name on the captain\'s list; she lies to at the pier and takes you back from the first minute')
own('BlueberryDeck', B, 'BlueberryHall', 'hall', 31, 19, 'InBlueberry', 'a round floor, blue and white, and fish behind the glass', places=[HALL], da='lift-door', name='BlueberryHall')
door('BlueberryHall', 'gates', 'SavannaSouth', 'school-gate')
neck('lacey1', 'BlueberryHall', 'gates', 'the TERARIUM gates read no pass of yours', width=2)
ROOMS = 'Blueberry Academy, rooms'
own('BlueberryHall', B, 'Corridor', 'hall', 31, 11, 'InBlueberry', 'a tube of glass, and a whale going by', places=[ROOMS], da='terminal-door', name='BlueberryCorridor')
own('BlueberryHall', B, 'ClubRoom', 'hall', 21, 15, 'InBlueberry', 'sofas nobody dares to sit on', places=['Blueberry League Club room'], da='club-door', name='Blueberry_ClubRoom')
neck('drayton', 'BlueberryHall', 'club-door', 'KIERAN lets in no one but a challenger', width=2)
own('BlueberryCorridor', B, 'Cafeteria', 'hall', 21, 15, 'InBlueberry', 'plum pizza, and it is good', places=[ROOMS], da='cafeteria-door', name='Blueberry_Cafeteria')
own('BlueberryCorridor', B, 'Store', 'shop', 11, 9, 'InBlueberry', 'the one shop under the sea', places=[ROOMS], da='store-door', name='Blueberry_Store')
common('SEACLASS', 15, 12, 'hall', 'InBlueberry', 'rows of desks, and squid at the window')
common('SEABED', 9, 8, 'house', 'InBlueberry', 'a bed under a round window')
for n in ('ClassOne', 'ClassThree'):
    shared('BlueberryCorridor', B, n, 'SEACLASS')
for n in ('YourRoom', 'CarminesRoom', 'KieransRoom'):
    shared('BlueberryCorridor', B, n, 'SEABED')

door('CoastalSouth', 'labyrinth', 'TorchlitUpper', 'south')
door('TorchlitUpper', 'stair', 'TorchlitLower', 'stair')
door('CoastalNorth', 'labyrinth', 'TorchlitLower', 'south')
door('CanyonNorth', 'cavern', 'ChargestoneUpper', 'south')
door('CanyonSouth', 'cavern', 'ChargestoneLower', 'south')
door('ChargestoneUpper', 'stair', 'ChargestoneLower', 'stair')
door('ChargestoneUpper', 'cold-end', 'PolarSouth', 'cavern')
neck('amarys', 'ChargestoneUpper', 'cold-end', 'a steel shutter at the cold end', width=1)

batch('N1', 'the deck and the school', 'BlueberryDeck', 'BlueberryHall', 'BlueberryCorridor', 'Blueberry_ClubRoom', 'Blueberry_Cafeteria', 'Blueberry_Store', 'BlueberryCorridor_ClassOne')
batch('N2', 'the savanna', 'SavannaNorth', 'SavannaSouth', 'BlueberryCorridor_YourRoom')
batch('N3', 'the coast', 'CoastalNorth', 'CoastalSouth')
batch('N4', 'the labyrinth, the plaza', 'TorchlitUpper', 'TorchlitLower', 'BlueberryCorridor_ClassThree')
batch('N5', 'the canyon', 'CanyonNorth', 'CanyonSouth')
batch('N6', 'the plaza, the cavern', 'TerariumPlaza', 'ChargestoneUpper', 'ChargestoneLower', 'BlueberryCorridor_CarminesRoom')
batch('N7', 'the cold', 'PolarNorth', 'PolarSouth', 'BlueberryCorridor_KieransRoom')

OVER = {}
QUIET = {'BlueberryDeck': 'a deck of steel', 'TerariumPlaza': 'the hub, no grass'}
BED, CLASS = ['a bed, a desk'], ['desks, a board']
HOLDS = {
    'BlueberryDeck': ['the lift', 'the pier with the captain'],
    'SavannaNorth': ['the outdoor classroom', 'a rest stop', 'TM221, TM204, TM218, TM181', 'wild: VENONAT, DODUO, EXEGGCUTE, RHYHORN, SCYTHER, TAUROS, GIRAFARIG, TRAPINCH, SANDILE, BLITZLE; rare KANGALOOP'],
    'SavannaSouth': ['the plaza of CRISPIN', 'the gate of the school', 'a rest stop', 'TM067, TM069, TM074, TM229', 'wild: CHANSEY, ELECTABUZZ, MAGMAR, SMEARGLE, DEERLING, LITLEO, VULLABY, RUFFLET, RELLOR, DEWPIDER; rare RAITORA'],
    'CoastalNorth': ['the plaza of LACEY', 'a rest stop on the E land', 'a bar of sand', 'TM206, TM214, TM215, TM075', 'wild: TENTACOOL, SLOWPOKE, HORSEA, FINNEON, LUVDISC, EXEGGUTOR, CRABRAWLER, BRUXISH, ALOMOMOLA, PIKIPEK; rare CORSOREEF'],
    'CoastalSouth': ['the outdoor classroom', 'a lake in a bowl', 'the mouth of the labyrinth', 'TM063, TM154, TM058, TM190', 'wild: ODDISH, GRIMER, SLAKOTH, TORKOAL, ZANGOOSE, SEVIPER, COTTONEE, GOTHITA, ORICORIO, COMFEY; rare CORIBALIS'],
    'TerariumPlaza': ['the great crystal', 'SYNCLAIRE\'s corner', 'TM171, TM074, TM053'],
    'CanyonNorth': ['a bridge of rock', 'a rest stop', 'a mouth of the cavern', 'TM219, TM210, TM220, TM216', 'wild: MAGNEMITE, HITMONLEE, HITMONCHAN, SKARMORY, BELDUM, AXEW, GOLETT, DRILBUR, KLEAVOR, MINIOR; rare JUNGORE'],
    'CanyonSouth': ['the plaza of AMARYS', 'the NATURE PRESERVE', 'the outdoor classroom', 'TM049, TM165, TM117, TM089', 'wild: PLUSLE, MINUN, SWABLU, SCRAGGY, MINCCINO, JOLTIK, ESPURR, CHINCHOU, CRANIDOS, SHIELDON; rare SHARMOR'],
    'PolarNorth': ['the plaza of DRAYTON', 'ice islands', 'TM222, TM209, TM212, TM087', 'wild: SEEL, LAPRAS, QWILFISH, SNOVER, CUBCHOO, SNUBBULL, HORSEA, CRABOMINABLE, SOLOSIS, DURALUDON; rare PUFLUFF'],
    'PolarSouth': ['a mountain in rings', 'the outdoor classroom', 'the cavern\'s cold mouth', 'TM013, TM135, TM078, TM143', 'wild: SANDSHREW, VULPIX, PORYGON, RHYDON, NUMEL, BELDUM, GOLETT, AXEW, MILCERY, SINISTEA; rare TITANICE'],
    'TorchlitUpper': ['a maze', 'a stair down', 'TM144, TM145', 'wild: DIGLETT, MAGMAR, SMEARGLE, NUMEL, CAMERUPT, TORKOAL, INKAY, FLETCHLING; rare DIALITH'],
    'TorchlitLower': ['four square stones', 'a water path', 'TM146, TM223, TM106', 'wild: DUGTRIO, SLOWPOKE, BLISSEY, SLAKOTH, ROTOM, ARAQUANID, MINIOR; rare TACTITE'],
    'ChargestoneUpper': ['the giant stone', 'the steel shutter', 'TM136, TM086', 'wild: MAGNEMITE, ELECTABUZZ, PLUSLE, MINUN, JOLTIK, TYNAMO, GOLETT, DRILBUR; rare SLOTHOHM'],
    'ChargestoneLower': ['three rooms', 'TM126, TM210', 'wild: MAGNETON, PORYGON, SCIZOR, BELDUM, ROTOM, GALVANTULA, EELEKTRIK, MINIOR; rare MONOHM'],
    'BlueberryHall': ['a desk', 'the TERARIUM gates', 'the club room\'s door'], 'BlueberryCorridor': ['a tube of glass, seven doors'], 'Blueberry_ClubRoom': ['sofas, a computer'], 'Blueberry_Cafeteria': ['tables, a counter'], 'Blueberry_Store': ['a counter, shelves'],
    **{'BlueberryCorridor_' + n: CLASS for n in ('ClassOne', 'ClassThree')}, **{'BlueberryCorridor_' + n: BED for n in ('YourRoom', 'CarminesRoom', 'KieransRoom')},
}
SPOTS = {'BlueberryDeck': ['captain'], 'SavannaNorth': ['classroom', 'rest'], 'SavannaSouth': ['plaza', 'rest'], 'CoastalNorth': ['plaza', 'rest'], 'CoastalSouth': ['classroom'], 'TerariumPlaza': ['core'], 'CanyonNorth': ['rest'],
         'CanyonSouth': ['plaza', 'preserve'], 'PolarNorth': ['plaza'], 'PolarSouth': ['classroom'], 'TorchlitUpper': ['maze'], 'TorchlitLower': ['stones'], 'ChargestoneUpper': ['stone'], 'ChargestoneLower': ['room'],
         'BlueberryHall': ['desk'], 'Blueberry_ClubRoom': ['kieran']}
ONLY = {}
LEFT_OUT = {}
OWNER = {}
