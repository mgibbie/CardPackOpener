"""The atlas of PALDEA, fifth part: SOUTH PROVINCE, AREA TWO with CORTONDO. The grid is part_1_south's."""
from atlas_kit import *

S, C = 'SOUTH PROVINCE', 'CORTONDO'
LANDS = [C]
A2, W1 = 'South Province, Area Two', 'West Province, Area One'

out('AreaTwo', S, 'field', 60, 46, 'Orchard', 'a red CENTER at the end of the city\'s bridge, a fall behind it, stubble as far as one sees', at=(-90, -242),
    shape='a broad slope between a cliff N and a river E, the road bending S across it', places=[A2])
out('AreaTwoSouth', S, 'field', 60, 50, 'Orchard', 'a press house in the middle of olives that stand like soldiers', at=(-75, -196),
    shape='two low terraces of olives over a river, a causeway S', places=[A2])
out('AreaTwoOrchard', S, 'field', 60, 46, 'Orchard', 'the Grand Olive Orchard: terrace over terrace of old silver trees', at=(-135, -192),
    shape='three terraces that step down to a river bent round their foot', places=[A2])
out('Cortondo', C, 'village', 50, 40, 'Cortondo', 'a mill over a green GYM, and everywhere barrels of olives', at=(-140, -232),
    shape='a market street below, a square above it, one flight of steps between', places=['Cortondo'])
take('area-two', 'AreaTwo')
take('area-two-south', 'AreaTwoSouth')
take('league-south', 'AreaTwo')
climb('AreaTwo', 'League', 'north', 'the cliff under the LEAGUE\'s shelf; nothing but ROCK CLIMB goes up or down it')
grid('AreaTwo', 'left', 'Cortondo', -206, 5, GRASS)
grid('AreaTwo', 'down', 'AreaTwoSouth', -66, 6, EARTH)
grid('AreaTwoSouth', 'left', 'AreaTwoOrchard', -172, 6, GRASS)
grid('Cortondo', 'down', 'AreaTwoOrchard', -118, 4, EARTH)
river('Mesagoza', 'AreaTwo', -240, 18)
seam('Mesagoza', 'AreaTwoSouth', 'the moat of the city, a weir across it')
river('StairRoad', 'AreaTwoSouth', -195, 5)
river('AreaTwo', 'AreaTwoSouth', -36, 4)
river('AreaTwoSouth', 'AreaTwoOrchard', -156, 5)
wait('west-bridge', 'AreaTwoOrchard', W1, 'katy', 'left', 20, 3, WHITE, 'the west bridge over the river')
later('Cortondo', W1, 'katy', 'down the steps to the orchard and over its west bridge, the same choke')
neck('katy', 'AreaTwoOrchard', 'west-bridge', 'an olive as big as a cart, wedged between the walls of the bridge', width=3)
wait('area-four-north', 'AreaTwoSouth', 'South Province, Area Four', 'katy', 'down', 23, 3, WHITE, 'the causeway over the river')
neck('katy', 'AreaTwoSouth', 'area-four-north', 'a farm gate on the causeway', more='river', width=3)

shared('AreaTwoSouth', S, 'PressHouse', 'HOME')
common('GYM', 17, 13, 'hall', 'InGym', 'a great screen, a BALL of pale gold in the floor, and a door at the back to whatever the LEADER has thought of')
shared('Cortondo', C, 'Gym', 'GYM')
MAPS[full('Cortondo_Gym')]['places'] = ['Cortondo']
own('Cortondo_Gym', C, 'OliveRun', 'roof', 20, 40, 'Cortondo', 'a run between dry walls, and at its end a basket for a fruit as big as a cart', name='Cortondo_OliveRun', da='field-door')
MAPS[full('Cortondo_OliveRun')]['shape'] = 'a long walled run that bends four times, one way in, in the S'
shared('Cortondo', C, 'Bakery', 'FOOD_SHOP')
shared('Cortondo', C, 'Deli', 'FOOD_SHOP')
own('Cortondo', C, 'Patisserie', 'shop', 13, 10, 'InShop', 'KATY\'s own cakes, honey-yellow, under a bell of glass')
shared('Cortondo', C, 'MillersHouse', 'HOME')
shared('Cortondo', C, 'PickersHouse', 'HOME')
shared('Cortondo', C, 'CoopersHouse', 'HOME')

batch('T1', 'the bridge meadows and CORTONDO', 'AreaTwo', 'Cortondo')
batch('T2', 'the olives', 'AreaTwoSouth', 'AreaTwoOrchard')
batch('T3', 'the rooms of CORTONDO and the olive run', 'Cortondo_Gym', 'Cortondo_OliveRun', 'Cortondo_Patisserie', 'Cortondo_Bakery', 'Cortondo_Deli')
batch('T4', 'the same rooms behind other doors', 'Cortondo_MillersHouse', 'Cortondo_PickersHouse', 'Cortondo_CoopersHouse', 'AreaTwoSouth_PressHouse')

OVER = {}
QUIET = {'Cortondo': 'a village', 'Cortondo_OliveRun': 'a field of the GYM'}
HOLDS = {
    'AreaTwo': ['the bridge from MESAGOZA, 3 wide, over the river along the E side', 'a CENTER N of the road; a fall and a stream behind it', 'stubble fields with dry walls round them, olives in rows, a watch tower W', 'the passage N to the LEAGUE\'s cliff',
                'wild: SMOLIV, COMBEE, HOPPIP, SUNKERN, TAROUNTULA, NYMBLE, FIDOUGH, LECHONK, PAWMI, FLETCHLING, KRICKETOT; rare KITLING, BIRBIE'],
    'AreaTwoSouth': ['the press house among olives; the land bridge E, the track W', 'the river along the S, the causeway over it', 'TM012, TM019', 'wild: PHANPY, SKIDDO, MUDBRAY, BOUNSWEET, APPLIN, HAPPINY, RIOLU, PACHIRISU, DEERLING; PSYDUCK and WOOPER in the river; rare BERRYUM'],
    'AreaTwoOrchard': ['three terraces of olives, a flight of steps in each face, each at another place', 'the river W and S, the west bridge with the olive in it', 'TM072, TM116', 'wild: VESPIQUEN, TARGET'.replace('TARGET', 'TINKATINK') + ', DIGLETT, SHROODLE, MASCHIFF, HATENNA, BRONZOR, BONSLY; rare BERRYUM'],
    'Cortondo': ['the GYM, the court, the mill and the cake shop above, the market and the CENTER below', 'yellow parasols, barrels, crates', 'BIG ROOT, TM037'],
    'Cortondo_Gym': ['a desk, a screen, the BALL in the floor, a door in the N wall'], 'Cortondo_OliveRun': ['the great olive in the S, the basket in the N, walls between that leave one way'],
    'Cortondo_Patisserie': ['a counter of cakes, two tables'], 'Cortondo_Bakery': ['the shared shop'], 'Cortondo_Deli': ['the shared shop'],
    'Cortondo_MillersHouse': ['the shared room'], 'Cortondo_PickersHouse': ['the shared room'], 'Cortondo_CoopersHouse': ['the shared room'], 'AreaTwoSouth_PressHouse': ['the shared room'],
}
SPOTS = {'AreaTwo': ['center'], 'AreaTwoSouth': ['press'], 'AreaTwoOrchard': ['view'], 'Cortondo': ['center', 'katy'], 'Cortondo_Gym': ['desk'], 'Cortondo_OliveRun': ['start', 'goal'], 'Cortondo_Patisserie': ['katy']}
ONLY = {}
LEFT_OUT = {}
OWNER = {}
