"""The atlas of PALDEA, twelfth part: EAST PROVINCE, AREA THREE, ZAPAPICO, TAGTREE THICKET and DALIZAPA PASSAGE. The grid is part_1_south's."""
from atlas_kit import *

E, Z, T, D = 'EAST PROVINCE', 'ZAPAPICO', 'TAGTREE THICKET', 'DALIZAPA PASSAGE'
LANDS = [Z, T, D]
E3, ZA, TA, DA = 'East Province, Area Three', 'Zapapico', 'Tagtree Thicket', 'Dalizapa Passage'
N1, N2, W3, SF = 'North Province, Area One', 'North Province, Area Two', 'West Province, Area Three', 'Glaseado South field'

out('Quarry', E, 'field', 60, 60, 'Quarry', 'a bite taken out of a mountain, tan steps with scaffolds on them', at=(140, -406),
    shape='a horseshoe of two rock steps open to the S, a river along the S edge', places=[E3])
out('SpiralMountain2', E, 'field', 60, 50, 'Quarry', 'a hill like a snail\'s shell, and a wind that wants your hat', at=(140, -456),
    shape='three rock rings one on the other, each with its steps on another side, a river N', places=[E3])
out('SkylineCoast', E, 'field', 50, 50, 'Eastland', 'the green cape, and from its edge a million lights of LEVINCIA', at=(200, -416),
    shape='a green cape, high ground N, the sea along the E', places=[E3])
out('QuarryMine', E, 'cave', 50, 50, 'Mine', 'holes as wide as a house, and something of steel that goes from one to the next',
    shape='three halls one over the other, props between them, a shelf NE', places=['East Area Three mines'])
out('Zapapico', Z, 'village', 30, 30, 'Quarry', 'brick and coal dust, and the great wheel turning over all of it', at=(110, -386),
    shape='one yard of earth under a pit wheel, houses along its N and S', places=[ZA])
out('TagtreeThicket', T, 'field', 70, 60, 'Tagtree', 'black trees, and on every trunk a paw that glows blue or pink', at=(70, -446),
    shape='three clearings in dense wood strung on one path, a lake NE, a river across', places=[TA])
out('NaviCamp', T, 'field', 50, 40, 'Tagtree', 'violet tents in a wood that is painted from top to bottom', at=(20, -436),
    shape='a square of spikes in a clearing, its gate E', places=['Navi Squad\'s Base'])
out('DalizapaEast', D, 'field', 60, 40, 'Highpass', 'hot springs smoking between patches of snow', at=(50, -386),
    shape='a pass under a cliff, three springs in a row S of the road', places=[DA])
out('DalizapaWest', D, 'field', 60, 40, 'Highpass', 'the top of the pass: snow on both sides, and the whole west below', at=(-10, -386),
    shape='a pass under a cliff that parts for a stair N, a ruin S', places=[DA])
out('DalizapaCave', D, 'cave', 40, 40, 'Coldcave', 'a warm pool in a cold cave, blue light in its steam',
    shape='a ring of floor round a pool, a room E, a tunnel W', places=['Dalizapa cave'])
out('MedaliCave', D, 'cave', 40, 30, 'Coldcave', 'a short way under a long hill, polished by a hundred years of boots',
    shape='one S of floor from E to W, a pool in its bend', places=['Medali Cave'])

take('inlet', 'Quarry')
take('cape', 'SkylineCoast')
seam('Quarry', 'Levincia', 'the wood behind the city')
grid('Quarry', 'right', 'SkylineCoast', -373, 6, GRASS)
grid('Quarry', 'up', 'SpiralMountain2', 142, 6, GRASS)
grid('Quarry', 'left', 'Zapapico', -367, 6, GRASS)
seam('SpiralMountain2', 'SkylineCoast', 'the high ground of the cape')
seam('SpiralMountain2', 'TagtreeThicket', 'the thicket, no way through')
seam('Zapapico', 'TagtreeThicket', 'the thicket, no way through')
grid('Quarry', 'left', 'TagtreeThicket', -394, 3, EARTH)
neck('orthworm', 'Quarry', 'TagtreeThicket', 'the road has sunk: a step two tiles high', width=3)
door('Quarry', 'mine-mouth', 'QuarryMine', 'foot')
door('Quarry', 'mine-top', 'QuarryMine', 'top')
grid('Zapapico', 'left', 'DalizapaEast', -372, 3, EARTH)
neck('atticus', 'Zapapico', 'DalizapaEast', 'the crew\'s bamboo fence and a ditch of sludge', width=3)
grid('TagtreeThicket', 'left', 'NaviCamp', -420, 6, GRASS)
grid('TagtreeThicket', 'down', 'DalizapaEast', 80, 3, EARTH)
neck('atticus', 'TagtreeThicket', 'DalizapaEast', 'the crew\'s bamboo fence and a ditch of sludge', more='wood', width=3)
grid('DalizapaEast', 'left', 'DalizapaWest', -366, 6, GRASS)
door('DalizapaEast', 'cave-east', 'DalizapaCave', 'east')
door('DalizapaWest', 'cave-west', 'DalizapaCave', 'west')
door('DalizapaWest', 'medali-cave', 'MedaliCave', 'east')
later('MedaliCave', 'Medali', 'kofu', 'the W mouth of the cave, drawn with MEDALI')

wait('north-two', 'SkylineCoast', N2, 'ortega', 'up', 14, 3, EARTH, 'the bridge N, a chain across it')
neck('ortega', 'SkylineCoast', 'north-two', 'RUCHBAH SQUAD\'s chain across the road N', more='east', width=3)
later('SpiralMountain2', N1, 'ortega', 'by the cape and AREA TWO of the north, the same chain')
wait('sea-cape', 'SkylineCoast', 'East Paldean Sea', 'dondozo', 'right', 24, 3, WATER, 'between two reefs under the cape')
neck('dondozo', 'SkylineCoast', 'sea-cape', 'the tide race between the reefs turns every swimmer back', more='sea', width=3)
wait('tagtree-north', 'TagtreeThicket', SF, 'ryme', 'up', 12, 3, EARTH, 'the stair to the snow')
neck('ryme', 'TagtreeThicket', 'tagtree-north', 'the avalanche watch has roped the stair off', more='snow', width=3)
wait('north-one', 'TagtreeThicket', N1, 'ortega', 'up', 46, 3, EARTH, 'the path N')
neck('ortega', 'TagtreeThicket', 'north-one', 'RUCHBAH SQUAD\'s third toll house', more='wood', width=3)
wait('dalizapa-north', 'DalizapaWest', SF, 'ryme', 'up', 40, 3, EARTH, 'the stair to the snow')
neck('ryme', 'DalizapaWest', 'dalizapa-north', 'the avalanche watch has roped the stair off', more='pass', width=3)
wait('medali-east', 'DalizapaWest', 'Medali', 'kofu', 'left', 11, 3, EARTH, 'the E gate of MEDALI')
neck('kofu', 'DalizapaWest', 'medali-east', 'a jam of food carts before the E gate', more='east', width=3)
wait('west-three', 'DalizapaWest', W3, None, 'left', 27, 6, GRASS, 'the meadows of the west')

shared('Zapapico', Z, 'Mart', 'GOODS_SHOP')
shared('Zapapico', Z, 'MinersHouse', 'HOME')
shared('Zapapico', Z, 'CollectorsHouse', 'HOME')

batch('A5', 'AREA THREE', 'Quarry', 'SkylineCoast')
batch('A6', 'the spiral and ZAPAPICO', 'SpiralMountain2', 'Zapapico', 'Zapapico_Mart', 'Zapapico_MinersHouse', 'Zapapico_CollectorsHouse')
batch('A7', 'TAGTREE THICKET', 'TagtreeThicket', 'NaviCamp')
batch('A8', 'DALIZAPA PASSAGE', 'DalizapaEast', 'DalizapaWest', 'DalizapaCave')
batch('A9', 'the mine and MEDALI CAVE', 'QuarryMine', 'MedaliCave')

OVER = {('East Province, Area One', ZA): 'by AREA TWO and the quarry', ('East Province, Area One', E3): 'by AREA TWO and the road over the inlet'}
QUIET = {'NaviCamp': 'a camp full of people', 'Zapapico': 'a town'}
HOLDS = {
    'Quarry': ['a horseshoe of two rock steps, scaffolds, rails, trucks', 'two mouths of the mine', 'a CENTER on the floor', 'the river S with its bridge', 'the high road W to TAGTREE, 3 wide', 'TM168, TM094, a SUN STONE', 'wild: NACLI, ROLYCOLY, BRONZOR, MUDBRAY, ORTHWORM, VAROOM, CAPSAKID, TINKATINK, CHARCADET, PAWNIARD; SLOWPOKE in the river; rare PROTOWATT, MOBIPUP, TERRABBIT'],
    'SpiralMountain2': ['three rings, one on the other, steps S, W and E', 'a river N', 'TM086 on the top', 'TM106', 'wild: LYCANROC, STONJOURNER, FLETCHINDER, RUFFLET, VULLABY, GLIGAR, RHYHORN, TORKOAL, SCYTHER; rare MOBIPUP, TERRABBIT'],
    'SkylineCoast': ['the road from the bridge of LEVINCIA', 'high ground N with a watch tower, the view', 'the road N, chained, 3 wide', 'TM108, a DAWN STONE', 'wild: SUNFLORA, MASQUERAIN, LILLIGANT, VESPIQUEN, KILOWATTREL, FLAMIGO, TOXEL, LUXIO; FINIZEN, PELIPPER; rare PROTOWATT'],
    'QuarryMine': ['three halls, holes in the floor of the middle one', 'pit props, trucks, lanterns', 'a shelf NE with the upper mouth', 'TM126, TM045', 'wild: DIGLETT, DUGTRIO, ROLYCOLY, NACLI, GLIMMET, MAKUHITA, SABLEYE, MEDITITE; rare TERRABBIT'],
    'Zapapico': ['the pit wheel NW', 'a CENTER, a MART, two houses', 'coal heaps, trucks on rails', 'the fence across the road W, 3 wide'],
    'Zapapico_Mart': ['the shared shop'], 'Zapapico_MinersHouse': ['the shared room'], 'Zapapico_CollectorsHouse': ['the shared room'],
    'TagtreeThicket': ['painted trees along the path', 'a CENTER on the E side', 'a river with one bridge, a lake NE', 'three ways shut: S to the pass, N to the snow, N to the coast', 'TM074, TM128', 'wild: GRAFAIAI, SHROODLE, FOONGUS, AMOONGUSS, GASTLY, HAUNTER, MUNCHLAX, STANTLER, NOIBAT, KIRLIA; rare NECTURINE, MIASMITE, TANCOON'],
    'NaviCamp': ['a wall of spikes, one gate E', 'violet tents, green light, a stage', 'ATTICUS on the stage'],
    'DalizapaEast': ['three springs under steam', 'a mouth in the N cliff', 'a CENTER by the road', 'TM105, TM115', 'wild: SKUNTANK, GOTHORITA, GABITE, FROSLASS, SNEASEL, HARIYAMA, ESPEON, UMBREON; rare COMETEOR, SCRATCHET'],
    'DalizapaWest': ['two mouths in the N cliff', 'the stair N, roped off', 'a ruin S', 'the E gate of MEDALI, 3 wide; the meadows SW', 'TM031, a SHINY STONE', 'wild: COPPERAJAH, KILOWATTREL, MORGREM, BANETTE, GLACEON, BLISSEY, WUGTRIO, DRIFBLIM; rare COMETEOR, SCRATCHET'],
    'DalizapaCave': ['a pool in the middle', 'a room E with an ICE STONE', 'TM101', 'wild: GABITE, MEDICHAM, MISDREAVUS, SABLEYE, NOIBAT, FRIGIBAX, HATTREM; rare COMETEOR'],
    'MedaliCave': ['one way from E to W', 'TM006', 'wild: DIGLETT, TAUROS, SNEASEL, HARIYAMA, DUDUNSPARCE, BRONZONG; rare SCRATCHET'],
}
SPOTS = {'Quarry': ['center', 'floor'], 'SpiralMountain2': ['top'], 'SkylineCoast': ['view'], 'QuarryMine': ['orthworm'], 'Zapapico': ['center', 'wheel'], 'TagtreeThicket': ['center', 'lake'], 'NaviCamp': ['atticus', 'gate'], 'DalizapaEast': ['center', 'springs'], 'DalizapaWest': ['ruin'], 'DalizapaCave': ['pool'], 'MedaliCave': ['bend']}
ONLY = {}
LEFT_OUT = {}
OWNER = {}
