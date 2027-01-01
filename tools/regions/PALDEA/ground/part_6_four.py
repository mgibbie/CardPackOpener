"""The atlas of PALDEA, sixth part: SOUTH PROVINCE, AREA FOUR. The grid is part_1_south's."""
from atlas_kit import *

S = 'SOUTH PROVINCE'
LANDS = []
A4 = 'South Province, Area Four'

out('AreaFourLakes', S, 'field', 60, 56, 'Orchard', 'lakes on three steps, and white water falling from each to the next', at=(-80, -146),
    shape='a high bank with two falls in its face, lakes E and W of one road that comes down a flight of steps', places=[A4])
out('AreaFourBeach', S, 'field', 60, 40, 'Headland', 'the first warm sand of the west, and a mountain with its door shut by fallen rock', at=(-80, -90),
    shape='a bow of sand under a low cliff, a mountain at its W end, reefs in the water', places=[A4])
take('area-four', 'AreaFourLakes')
take('area-four-north', 'AreaFourLakes')
river('AreaTwoSouth', 'AreaFourLakes', -30, 5)
seam('AreaTwoOrchard', 'AreaFourLakes', 'trees on both banks of the orchard\'s river')
seam('AreaFourBeach', 'Valley', 'the wooded back of the valley\'s W hill')
grid('AreaFourLakes', 'down', 'AreaFourBeach', -60, 7, EARTH)
wait('sea-four', 'AreaFourBeach', 'South Paldean Sea', 'dondozo', 'down', 30, 3, WATER, 'between two reefs off the beach')
neck('dondozo', 'AreaFourBeach', 'sea-four', 'the tide race between the reefs turns every swimmer back', more='sea', width=3)
later('AreaFourBeach', 'Alfornada Cavern', 'quaking', 'the low mouth in the mountain at the W end of the beach; fallen rock until the ground is quiet')
later('AreaFourLakes', 'West Province, Area One', 'katy', 'over the causeway N and the west bridge of the orchard, the same choke')
later('AreaFourBeach', 'South Province, Area Six', 'dondozo', 'up the cliffs over the cave mouth, with ROCK CLIMB')

batch('U1', 'AREA FOUR', 'AreaFourLakes', 'AreaFourBeach')

OVER = {}
QUIET = {}
HOLDS = {
    'AreaFourLakes': ['the causeway from the olives in the N, the road to the valley E, the road to the beach S', 'a high bank W to E with one flight of steps and two falls in it', 'lakes E and W of the road, an islet in the W one', 'a hill E with a watch tower; TM024 on it',
                      'wild: FLAAFFY, PETILIL, GRUMPIG, RIOLU, TOXEL, HAWLUCHA, SCYTHER, PINECO, MEDITITE, SWABLU, FLOETTE, ROCKRUFF, CHARCADET, FLITTLE; BARBOACH, BUIZEL, BASCULIN, GOOMY, CHEWTLE, FLAMIGO in the lakes; rare KANGALOOP, BUBBALO'],
    'AreaFourBeach': ['a low cliff with one flight of steps, sand below it', 'the mountain W with a cave mouth behind fallen rock', 'reefs, and a gap between two of them', 'TM078, a WATER STONE',
                      'wild: PHANPY, NUMEL, CACNEA, SALAZZLE, NACLI, TOEDSCOOL, PRIMEAPE, RUFFLET; rare KANGALOOP'],
}
SPOTS = {'AreaFourLakes': ['tower'], 'AreaFourBeach': ['cavern']}
ONLY = {}
LEFT_OUT = {}
OWNER = {}
