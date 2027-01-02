"""The atlas of PALDEA, eleventh part: EAST PROVINCE, AREAS ONE and TWO, and LEVINCIA. The grid is part_1_south's."""
from atlas_kit import *

E, L = 'EAST PROVINCE', 'LEVINCIA'
LANDS = [E, L]
E1, E2, E3, ZA = 'East Province, Area One', 'East Province, Area Two', 'East Province, Area Three', 'Zapapico'

out('EastSlopes', E, 'field', 60, 50, 'Eastland', 'a great green slope, a tower on its brow, and the sea behind it', at=(130, -296),
    shape='a cross of roads on a slope, one broad hill NE, a small one SW, a pond SE', places=[E1])
out('EastBeach', E, 'field', 40, 50, 'Eastland', 'a beach so long that one cannot see who stands at its other end', at=(190, -296),
    shape='grass W, sand in a long bow, the sea E; a low cliff over the N end', places=[E1])
out('EastGully', E, 'field', 50, 40, 'Schedar', 'a red fort at the bottom of a gully, fire in every barrel', at=(80, -286),
    shape='a gully under a cliff, a square of spikes in it, the road round its E side', places=['Schedar Squad\'s Base'])
out('EastShelf', E, 'field', 70, 50, 'Eastland', 'two green shelves with a river between them, and one bridge', at=(130, -346),
    shape='a river from W to E between two slices of land, a mesa and a ruin N, the road and the CENTER S', places=[E2])
out('Levincia', L, 'village', 60, 70, 'Levincia', 'a pier bent like a bow with five blue halls on it, and lightning on a wall of glass', at=(200, -366),
    shape='two quarters with a broad canal between, a round island in the middle of its bridge, a pier along the E side', places=['Levincia'])

take('artazon-north', 'EastSlopes')
seam('Artazon', 'EastGully', 'the back of the gully, trees of the town')
seam('AreaThree', 'EastGully', 'the crater wall on one side, its back on the other')
grid('EastSlopes', 'left', 'EastGully', -270, 6, GRASS)
grid('EastSlopes', 'right', 'EastBeach', -275, 6, GRASS)
grid('EastSlopes', 'up', 'EastShelf', 150, 3, EARTH)
neck('mela', 'EastSlopes', 'EastShelf', 'Schedar\'s fire barrels across the road', width=3)
seam('EastBeach', 'EastShelf', 'the low cliff over the beach')
seam('EastBeach', 'Levincia', 'the sea wall of the city')
grid('EastShelf', 'right', 'Levincia', -322, 3, EARTH)
wait('inlet', 'EastShelf', E3, 'iono', 'up', 30, 3, EARTH, 'the road over the inlet')
neck('iono', 'EastShelf', 'inlet', 'a chain across the road: the quarry blasts, and only a badge from LEVINCIA gets one through', more='inlet', width=3)
wait('cape', 'Levincia', E3, 'iono', 'up', 20, 3, EARTH, 'the swing bridge to the green cape')
neck('iono', 'Levincia', 'cape', 'the swing bridge stands open', width=3)
later('EastSlopes', E3, 'iono', 'by AREA TWO and the road over the inlet, the same choke')
later('EastSlopes', ZA, 'iono', 'by AREA TWO and the quarry, the same choke')
wait('sea-beach', 'EastBeach', 'East Paldean Sea', 'dondozo', 'right', 30, 3, WATER, 'between two reefs off the long beach')
neck('dondozo', 'EastBeach', 'sea-beach', 'the tide race between the reefs turns every swimmer back', more='sea', width=3)
wait('sea-pier', 'Levincia', 'East Paldean Sea', 'dondozo', 'right', 30, 3, WATER, 'the gap in the sea wall behind the pier')
neck('dondozo', 'Levincia', 'sea-pier', 'the harbour\'s boom lies across the gap', more='sea', width=3)
later('EastShelf', 'East Paldean Sea', 'dondozo', 'by LEVINCIA\'s harbour')

shared('Levincia', L, 'Gym', 'GYM')
MAPS[full('Levincia_Gym')]['places'] = ['Levincia']
own('Levincia_Gym', L, 'Studio', 'roof', 24, 20, 'Levincia', 'a white floor between two neon signs, and somewhere a camera that is running', name='Levincia_Studio', da='field-door')
MAPS[full('Levincia_Studio')]['shape'] = 'a deck over the water in a rail, a court of paving, the way in S'
shared('Levincia', L, 'Supermarket', 'GOODS_SHOP', 'boxes to the ceiling, and everything in them cheaper than yesterday')
shared('Levincia', L, 'Deli', 'FOOD_SHOP')
shared('Levincia', L, 'Boutique', 'BOUTIQUE')
shared('Levincia', L, 'NorthTower', 'FLAT')
shared('Levincia', L, 'StreamTower', 'FLAT')
shared('Levincia', L, 'BoltTower', 'FLAT')
shared('Levincia', L, 'SouthTower', 'FLAT')

batch('Z1', 'AREA ONE', 'EastSlopes', 'EastGully')
batch('Z2', 'AREA TWO and the long beach', 'EastShelf', 'EastBeach')
batch('Z3', 'LEVINCIA', 'Levincia', 'Levincia_Gym', 'Levincia_Studio', 'Levincia_Supermarket', 'Levincia_Deli', 'Levincia_Boutique')
batch('Z4', 'the flats of LEVINCIA', 'Levincia_NorthTower', 'Levincia_StreamTower', 'Levincia_BoltTower', 'Levincia_SouthTower')

OVER = {('South Province, Area Three', E1): 'through ARTAZON and its north gate'}
QUIET = {'EastGully': 'a camp full of people', 'Levincia': 'a city', 'Levincia_Studio': 'a field of the GYM'}
HOLDS = {
    'EastSlopes': ['the road from ARTAZON\'s north gate', 'a CENTER where the roads cross', 'a hill with a watch tower NE', 'the road N to AREA TWO, 3 wide', 'TM050, TM032', 'wild: HOUNDOUR, FLAAFFY, SHINX, TAUROS, DROWZEE, VENONAT, PHANPY, FLETCHINDER, LITLEO, PAWMO, CHARCADET; PSYDUCK, MARILL in the pond; rare AGNITE'],
    'EastBeach': ['a long bow of sand, reefs', 'a low cliff N', 'TM049, TM071', 'wild: CRABRAWLER, SANDYGAST, WIGLETT, WATTREL, PINCURCHIN, SQUAWKABILLY; rare SCURLEY'],
    'EastGully': ['a cliff along the N', 'a square wall of spikes, one gate S', 'red tents, fire barrels, a stage', 'MELA on the stage'],
    'EastShelf': ['a CENTER by the road', 'a river W to E, one bridge', 'a mesa and a ruin N of it', 'the road E to LEVINCIA, 3 wide; the road N over the inlet', 'TM035, TM023, a FIRE STONE', 'wild: GROWLITHE, TAUROS, SKIDDO, SHROODLE, PACHIRISU, MAGNEMITE, DEDENNE, TADBULB, KILOWATTREL; BUIZEL, AZUMARILL in the river; rare SELKID, AVEDEN'],
    'Levincia': ['the N quarter: a CENTER, two towers, shops, the gate to the cape', 'a canal with a bridge and an island in its middle', 'the S quarter: the GYM and its court, a CENTER, towers', 'the pier with five blue halls, the gap in the sea wall'],
    'Levincia_Gym': ['a desk, a screen, the BALL in the floor, a door in the N wall'], 'Levincia_Studio': ['a paved floor, two neon signs, a rail'],
    'Levincia_Supermarket': ['the shared shop'], 'Levincia_Deli': ['the shared shop'], 'Levincia_Boutique': ['the shared shop'],
    'Levincia_NorthTower': ['the shared flat'], 'Levincia_StreamTower': ['the shared flat'], 'Levincia_BoltTower': ['the shared flat'], 'Levincia_SouthTower': ['the shared flat'],
}
SPOTS = {'EastSlopes': ['center', 'tower'], 'EastBeach': ['sand'], 'EastGully': ['mela', 'gate'], 'EastShelf': ['center', 'ruin'], 'Levincia': ['center-north', 'center-south', 'iono', 'island', 'pier'], 'Levincia_Gym': ['desk'], 'Levincia_Studio': ['middle']}
ONLY = {}
LEFT_OUT = {}
OWNER = {}
