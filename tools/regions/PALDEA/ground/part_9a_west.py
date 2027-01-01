"""The atlas of PALDEA, tenth part: WEST PROVINCE, AREA ONE. The grid is part_1_south's."""
from atlas_kit import *

W = 'WEST PROVINCE'
LANDS = [W]
W1, AS, CA = 'West Province, Area One', 'Asado Desert', 'Cascarrafa'

out('WestMills', W, 'field', 60, 50, 'Redland', 'three windmills on a river, turning over red dust', at=(-195, -192),
    shape='a river from NW to SE, a mill at each of its bends, one road with two bridges', places=[W1])
out('OpenSkyMountain', W, 'field', 60, 60, 'Redland', 'a mountain with a lake on its head, and boulders that come down to meet you', at=(-255, -202),
    shape='three great shelves on one another, the flights of steps on the other side each time, a round lake on the top', places=['Open Sky Mountain', W1])
out('SeginCamp', W, 'field', 50, 40, 'Segin', 'a black fort in the gold grass, violet light, and music one feels in the ground', at=(-190, -232),
    shape='a square of spikes with one gate S; the road goes round its W side', places=['Segin Squad\'s Base'])
out('WestCanyon', W, 'field', 50, 40, 'Redland', 'a canyon bent like a horseshoe with a fall at its back', at=(-190, -272),
    shape='one horseshoe of red cliff that opens S, a pool in it under a fall, the road W of it', places=['Segin Squad\'s Base'])
out('WestRoad', W, 'field', 60, 22, 'Redland', 'the end of the road: a fence, a cliff, and nothing but air beyond', at=(-195, -142),
    shape='a long shelf under a low cliff with one cave mouth, the road from its NW to its E end', places=[W1])
out('WestCoast', W, 'field', 60, 32, 'Redshore', 'a red cliff, a strip of sand, and a door in the rock with four words on it', at=(-255, -142),
    shape='a shelf along the N and E, a hook of sand under it, the sea in its arm', places=[W1])

take('west-bridge', 'WestMills')
seam('WestMills', 'Cortondo', 'trees on the corner of the village\'s hill')
seam('SeginCamp', 'Cortondo', 'the back of the village\'s hill, trees')
grid('WestMills', 'left', 'OpenSkyMountain', -160, 6, EARTH)
grid('WestMills', 'down', 'WestRoad', -182, 6, EARTH)
seam('WestRoad', 'Alfornada', 'the cliff over the town, trees at its foot')
grid('WestMills', 'up', 'SeginCamp', -166, 3, EARTH)
neck('bombirdier', 'WestMills', 'SeginCamp', 'STAR\'s guards in the middle of the N bridge', width=3)
grid('SeginCamp', 'up', 'WestCanyon', -186, 6, EARTH)
grid('WestRoad', 'left', 'WestCoast', -133, 6, EARTH)
seam('OpenSkyMountain', 'WestCoast', 'the foot of the mountain over the sea')

door('WestRoad', 'cavern-north', 'AlfornadaCavernPit', 'north')
neck('quaking', 'WestRoad', 'cavern-north', 'the road ends at a cliff, a gap lies before the mouth', width=1)
shared('WestCoast', W, 'IcerendShrine', 'TREASURE_SHRINE')
MAPS[full('WestCoast_IcerendShrine')]['places'] = ['Icerend Shrine']
neck('quaking', 'WestCoast', 'icerend-shrine-door', 'the old door over the sand: its post is out of reach but for a glider', more='shrine', width=1)
climb('WestCoast', 'SixCoast', 'down', 'the red cliff over the white one; nothing but ROCK CLIMB goes up or down it')
grid('WestCoast', 'down', 'SixCoast', -208, 5, GRASS)
wait('cascarrafa-south', 'WestCanyon', CA, 'kofu', 'up', 30, 3, EARTH, 'the south gate of CASCARRAFA')
neck('kofu', 'WestCanyon', 'cascarrafa-south', 'the city\'s south gate is down: everybody is at the market', width=3)
wait('asado-south', 'WestCanyon', AS, 'larry', 'up', 5, 3, EARTH, 'the road into the sand')
neck('larry', 'WestCanyon', 'asado-south', 'a League warden at the edge of the sand: something tears round in there', width=3)
wait('sea-west', 'WestCoast', 'West Paldean Sea', 'dondozo', 'left', 24, 3, WATER, 'between two reefs')
neck('dondozo', 'WestCoast', 'sea-west', 'the tide race between the reefs turns every swimmer back', more='sea', width=3)
later('WestMills', AS, 'larry', 'past the fort and N by the canyon: there stands the warden')
later('WestMills', CA, 'kofu', 'past the fort and N by the canyon: there stands the gate')
later('SeginCamp', CA, 'kofu', 'N by the canyon and the same gate')

batch('Y1', 'the mills and the fort', 'WestMills', 'SeginCamp')
batch('Y2', 'OPEN SKY MOUNTAIN and the canyon', 'OpenSkyMountain', 'WestCanyon')
batch('Y3', 'the end of the road and the coast', 'WestRoad', 'WestCoast', 'WestCoast_IcerendShrine')

OVER = {('Cortondo', W1): 'down the steps to the orchard and over its west bridge, the same choke', ('South Province, Area Four', W1): 'over the causeway N and the west bridge of the orchard, the same choke'}
QUIET = {'SeginCamp': 'a camp full of people', 'WestCoast_IcerendShrine': 'only CHIEN-PAO sleeps here, and the stakes decide when'}
HOLDS = {
    'WestMills': ['the west bridge from the orchards comes in E', 'a river with three windmills at its bends, two bridges', 'a CENTER where the roads meet', 'the N bridge to the fort, 3 wide', 'the ruin of a watch tower, TM113 by a mill', 'wild: MANKEY, PHANPY, PETILIL, FLABEBE, SKIDDO, YUNGOOS, MUDBRAY, SQUAWKABILLY, TINKATINK, CHARCADET; PSYDUCK, MARILL, CHEWTLE in the river; rare VOLCHIK'],
    'OpenSkyMountain': ['a flight of steps S, then N, then S again, up three shelves', 'boulders on the way', 'the lake on the top with an islet: BOMBIRDIER\'s', 'TM056, TM100', 'wild: NACLI, LARVITAR, MAKUHITA, ROCKRUFF, RUFFLET, FALINKS, SWABLU, BRONZOR; rare MODRILLE'],
    'SeginCamp': ['a square wall of spikes, one gate S', 'tents, a stage with screens, loudspeakers', 'the road W of it to the canyon', 'GIACOMO on the stage'],
    'WestCanyon': ['a horseshoe of cliff, a fall at its back, a pool', 'a cave mouth is left out', 'two gates N: CASCARRAFA\'s and the desert\'s', 'TM125, a THUNDER STONE', 'wild: VOLTORB, HAPPINY, GIBLE, SALANDIT, CAPSAKID, FLITTLE, NYMBLE, COMBEE; BASCULIN, BUIZEL in the pool; rare VOLCHIK'],
    'WestRoad': ['a CENTER at the last bend', 'the cave mouth of ALFORNADA CAVERN in the cliff, a gap before it', 'the end of the road at the cliff', 'wild: SABLEYE, NUMEL, PRIMEAPE, CYCLIZAR, PAWMI, DUNSPARCE; rare MODRILLE'],
    'WestCoast': ['a shelf of gold grass over the sea', 'a hook of sand', 'the door of ICEREND SHRINE in the cliff', 'the sheer way down to AREA SIX', 'TM061, a SUN STONE', 'wild: CRABRAWLER, WIGLETT, ARROKUDA, WATTREL, BOMBIRDIER; rare VOLCHIK'],
    'WestCoast_IcerendShrine': ['the shared shrine'],
}
SPOTS = {'WestMills': ['center', 'mill'], 'OpenSkyMountain': ['titan'], 'SeginCamp': ['giacomo', 'gate'], 'WestCanyon': ['fall'], 'WestRoad': ['center', 'road-end'], 'WestCoast': ['sand'], 'WestCoast_IcerendShrine': ['pedestal']}
ONLY = {}
LEFT_OUT = {}
OWNER = {}
