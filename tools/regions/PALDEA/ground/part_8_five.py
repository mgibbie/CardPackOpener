"""The atlas of PALDEA, eighth part: SOUTH PROVINCE, AREA FIVE. The grid is part_1_south's."""
from atlas_kit import *

S = 'SOUTH PROVINCE'
LANDS = []
A5 = 'South Province, Area Five'

out('FiveCanyon', S, 'field', 60, 50, 'Stony', 'a river between two red blocks, and a lake with one green island where it gets out', at=(100, -146),
    shape='two red blocks N with a river between them, a bridge, a lake SE', places=[A5])
out('FiveSwamp', S, 'field', 50, 50, 'Swamp', 'plank walks over water like cold tea, and trees that gave up', at=(100, -96),
    shape='five dark pools tied together with plank walks, one dry rim E', places=[A5])
out('SpiralMountain', S, 'field', 50, 50, 'Stony', 'a hill like a snail\'s house: the path goes round it three times', at=(160, -146),
    shape='three shelves on one another, each flight of steps on the other side', places=['Spiral Mountain', A5])
out('SecludedBeach', S, 'field', 30, 28, 'Headland', 'white sand that no road sign admits to', at=(150, -96),
    shape='a pocket of sand between two cliffs', places=['Secluded Beach', A5])
take('area-five', 'FiveCanyon')
grid('StonyCliffs', 'down', 'FiveCanyon', 103, 3, EARTH)
neck('klawf', 'StonyCliffs', 'FiveCanyon', 'fallen red rocks where the road goes down between the trees', more='canyon', width=3)
seam('FiveCanyon', 'SecludedBeach', 'the long wall over the beach')
seam('SpiralMountain', 'SecludedBeach', 'the foot of the hill, trees over the cliff')
grid('FiveCanyon', 'right', 'SpiralMountain', -121, 6, GRASS)
grid('FiveCanyon', 'down', 'FiveSwamp', 120, 6, GRASS)
grid('FiveSwamp', 'right', 'SecludedBeach', -80, 6, GRASS)
wait('sea-five', 'SecludedBeach', 'East Paldean Sea', 'dondozo', 'down', 14, 3, WATER, 'between two reefs off the white sand')
neck('dondozo', 'SecludedBeach', 'sea-five', 'the tide race between the reefs turns every swimmer back', more='sea', width=3)
later('FiveSwamp', 'South Paldean Sea', 'dondozo', 'E to the SECLUDED BEACH and out between its reefs, then round the point')
later('SecludedBeach', 'South Paldean Sea', 'dondozo', 'out between the reefs and round the point')

batch('W1', 'the canyon and the swamp', 'FiveCanyon', 'FiveSwamp')
batch('W2', 'SPIRAL MOUNTAIN and the SECLUDED BEACH', 'SpiralMountain', 'SecludedBeach')

OVER = {}
QUIET = {}
HOLDS = {
    'FiveCanyon': ['the road from the lakes, 2 wide, comes in W', 'two red blocks, a river between them, a stone bridge', 'a lake SE with an island, TM011 on it', 'a watch tower on the E block, TM073',
                   'wild: STANTLER, LARVITAR, ZANGOOSE, SEVIPER, STARAPTOR, LUXIO, AXEW, PAWNIARD, TALONFLAME, LITLEO, KLAWF; CHEWTLE and GOOMY in the water; rare TALKOO'],
    'FiveSwamp': ['dark pools, mud, plank walks over them', 'a CENTER on the dry rim E, near the way to the beach', 'TM051, TM050', 'wild: SLOWPOKE, CROAGUNK, SHROOMISH, MUDBRAY, CRABRAWLER, CLODSIRE, SCATTERBUG; BARBOACH and SHELLOS in the pools; rare FINJOY'],
    'SpiralMountain': ['one path that goes round three times', 'old columns and a view at the top', 'TM141', 'wild: EEVEE, SKIPLOOM, MAKUHITA, NACLSTACK, RALTS, SNOM, DEINO; rare TALKOO'],
    'SecludedBeach': ['a pocket of white sand', 'reefs, a gap between two of them', 'TM035', 'wild: SANDYGAST, WIGLETT, ARROKUDA; rare FINJOY'],
}
SPOTS = {'FiveCanyon': ['tower'], 'FiveSwamp': ['center'], 'SpiralMountain': ['top'], 'SecludedBeach': ['sand']}
ONLY = {'InletBeach': 'the cave the sea runs into', 'PocoPath': 'the white rail and the broom', 'LighthouseHill': 'the lighthouse', 'AreaFourBeach': 'the long bow of sand and the shut mountain', 'SecludedBeach': 'the pocket of sand between two cliffs', 'AreaThree': 'the crater wall and the CENTER', 'StonyCliffs': 'the C of ledges and KLAWF\'s ring', 'StonyPlateau': 'the ring of columns', 'FiveCanyon': 'the river between two blocks', 'SpiralMountain': 'the path that winds round'}
LEFT_OUT = {}
OWNER = {}
