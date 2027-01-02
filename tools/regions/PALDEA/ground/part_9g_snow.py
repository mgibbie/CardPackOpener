"""The atlas of PALDEA, sixteenth part: GLASEADO MOUNTAIN and MONTENEVERA. The grid is part_1_south's."""
from atlas_kit import *

G, V = 'GLASEADO MOUNTAIN', 'MONTENEVERA'
LANDS = [G, V]
WS, SF, PK, EA, NS = 'Glaseado West slope', 'Glaseado South field', 'Glaseado Peak', 'Glaseado East', 'Glaseado North shore'
N1, N3 = 'North Province, Area One', 'North Province, Area Three'

out('GlaseadoWest', G, 'field', 60, 60, 'Glaseado', 'four fingers of rock that reach out of the snow', at=(-70, -466),
    shape='the GRASP on a shelf W, ice sheets, a cliff N with the mouth of a cave, the road from S to N', places=[WS])
out('GlaseadoIceLake', G, 'field', 60, 40, 'Glaseado', 'a lake so cold that half of it stands still', at=(-120, -506),
    shape='a round lake half under ice, the road along its N side', places=[WS])
out('SnowStair', G, 'field', 30, 60, 'Glaseado', 'one flight of steps after the other into the white', at=(-10, -446),
    shape='four cliffs across the map, a stair in each, now W, now E', places=[SF])
out('GlaseadoSouth', G, 'field', 110, 40, 'Glaseado', 'a blue hall alone on a white field, and flags that snap in the wind', at=(-10, -486),
    shape='a long open field, the hall and the piste in the middle, ruins E, the road along the S', places=[SF])
out('GlaseadoPeak', G, 'field', 50, 60, 'Highpeak', 'the highest place in PALDEA, and nobody there', at=(-10, -546),
    shape='three hills on one another, the stair on another side each time, the road round the foot', places=[PK])
out('GlaseadoEast', G, 'field', 50, 60, 'Highpeak', 'a black stream that never freezes', at=(40, -546),
    shape='a stream from N to S with two bridges, shelves E and W of it', places=[EA])
out('GlaseadoShore', G, 'field', 100, 40, 'Highpeak', 'grey sand, grey sea, and a wind that comes straight from the ice', at=(-50, -586),
    shape='a long beach under one long low cliff with a cave mouth', places=[NS])
out('IceCave', G, 'cave', 40, 40, 'Rimecave', 'light that comes through the walls', at=None,
    shape='a bent hall with two sheets of ice to slide over, a pool, the way out N', places=['Ice cave'])
out('Montenevera', V, 'town', 50, 40, 'Montenevera', 'a beat one hears before one sees the village', at=(-60, -506),
    shape='streets like a Y, the stage at its fork, a hill of graves NE', places=[V.title()])

take('medali-north', 'GlaseadoWest')
take('slope-falls', 'GlaseadoWest')
take('slope-trail', 'GlaseadoIceLake')
take('dalizapa-north', 'SnowStair')
take('tagtree-north', 'GlaseadoSouth')
grid('GlaseadoWest', 'up', 'GlaseadoIceLake', -68, 6, SNOW)
grid('GlaseadoWest', 'up', 'Montenevera', -40, 6, SNOW)
grid('GlaseadoWest', 'right', 'GlaseadoSouth', -458, 3, EARTH)
neck('ryme', 'GlaseadoWest', 'GlaseadoSouth', 'a rope and a man who listens to the snow', more='west', width=3)
grid('Montenevera', 'right', 'GlaseadoSouth', -478, 3, EARTH)
neck('ryme', 'Montenevera', 'GlaseadoSouth', 'a rope at the end of the village: the loudspeakers shake the snow', width=3)
grid('Montenevera', 'right', 'GlaseadoPeak', -498, 3, EARTH)
neck('ryme', 'Montenevera', 'GlaseadoPeak', 'the same watch on the path to the peak', more='peak', width=3)
grid('SnowStair', 'up', 'GlaseadoSouth', 1, 6, SNOW)
grid('GlaseadoSouth', 'up', 'GlaseadoPeak', 10, 3, EARTH)
neck('ryme', 'GlaseadoSouth', 'GlaseadoPeak', 'the avalanche watch at the foot of the peak', more='foot', width=3)
grid('GlaseadoSouth', 'up', 'GlaseadoEast', 60, 3, EARTH)
neck('grusha', 'GlaseadoSouth', 'GlaseadoEast', 'the locked gate of the old N run', width=3)
grid('GlaseadoPeak', 'right', 'GlaseadoEast', -520, 3, EARTH)
neck('grusha', 'GlaseadoPeak', 'GlaseadoEast', 'the fence of the old run, on the far side of the peak', more='far', width=3)
grid('GlaseadoPeak', 'up', 'GlaseadoShore', 4, 3, EARTH)
neck('grusha', 'GlaseadoPeak', 'GlaseadoShore', 'the same fence over the shore', more='shore', width=3)
grid('GlaseadoEast', 'up', 'GlaseadoShore', 42, 6, SNOW)
seam('GlaseadoIceLake', 'Montenevera', 'firs on the ridge')
seam('GlaseadoIceLake', 'CasseroyaFalls', 'the ledge over the falls')
seam('GlaseadoWest', 'SnowStair', 'a wall of rock under snow')
seam('GlaseadoWest', 'RiverMoor', 'the back of the moor, firs')
seam('Medali', 'SnowStair', 'the edge of the plateau')
seam('NaviCamp', 'SnowStair', 'the back of the camp, firs')
door('GlaseadoWest', 'ice-cave', 'IceCave', 'south')
door('GlaseadoShore', 'ice-cave', 'IceCave', 'north')
neck('grusha', 'GlaseadoShore', 'ice-cave', 'a wall of ice that GRUSHA\'s men cut open', more='ice', width=1)
wait('north-three', 'GlaseadoIceLake', N3, 'grusha', 'up', 32, 3, EARTH, 'the gorge of the river')
neck('grusha', 'GlaseadoIceLake', 'north-three', 'a gate across the gorge', more='gorge', width=3)
wait('north-three-shore', 'GlaseadoShore', N3, None, 'left', 26, 6, SNOW, 'where the snow ends')
wait('north-one-ledge', 'GlaseadoEast', N1, 'ortega', 'right', 16, 3, EARTH, 'the road by the stream')
neck('ortega', 'GlaseadoEast', 'north-one-ledge', 'RUCHBAH SQUAD\'s pink toll house; its price is never enough', width=3)
later('GlaseadoShore', N1, 'ortega', 'by the ledge over the stream')
wait('sea-north', 'GlaseadoShore', 'North Paldean Sea', 'dondozo', 'up', 48, 3, WATER, 'between floes')
neck('dondozo', 'GlaseadoShore', 'sea-north', 'the race between the rocks turns every swimmer back', more='north', width=3)

shared('GlaseadoSouth', G, 'Gym', 'GYM')
MAPS[full('GlaseadoSouth_Gym')]['places'] = [SF]
own('GlaseadoSouth_Gym', G, 'Piste', 'roof', 24, 36, 'Highpeak', 'ice underfoot and a flag at every turn', name='GlaseadoSouth_Piste', da='field-door')
MAPS[full('GlaseadoSouth_Piste')]['shape'] = 'a long run of ice sheets with gates, a floor at its N end'
shared('Montenevera', V, 'Gym', 'GYM')
MAPS[full('Montenevera_Gym')]['places'] = [V.title()]
own('Montenevera_Gym', V, 'Graves', 'roof', 24, 20, 'Montenevera', 'a court between old graves, lit by paper', name='Montenevera_Graves', da='field-door')
MAPS[full('Montenevera_Graves')]['shape'] = 'a paved court, graves in rows on both sides, the way in S'
shared('Montenevera', V, 'Deli', 'FOOD_SHOP')
shared('Montenevera', V, 'Supply', 'GOODS_SHOP')
shared('Montenevera', V, 'SingersHouse', 'HOME')
shared('Montenevera', V, 'LanternHouse', 'HOME')

batch('E1', 'the W slope', 'GlaseadoWest', 'GlaseadoIceLake')
batch('E2', 'the S field', 'GlaseadoSouth', 'SnowStair')
batch('E3', 'MONTENEVERA and the piste', 'Montenevera', 'Montenevera_Graves', 'GlaseadoSouth_Piste', 'GlaseadoSouth_Gym', 'Montenevera_Gym', 'Montenevera_Deli', 'Montenevera_Supply')
batch('E4', 'the peak and the stream', 'GlaseadoPeak', 'GlaseadoEast')
batch('E5', 'the N shore and the ICE CAVE', 'GlaseadoShore', 'IceCave', 'Montenevera_SingersHouse', 'Montenevera_LanternHouse')

OVER = {}
QUIET = {'Montenevera': 'a village', 'Montenevera_Graves': 'a field of the GYM', 'GlaseadoSouth_Piste': 'a field of the GYM'}
ROOM = ['the shared room']
HOLDS = {
    'GlaseadoWest': ['the GRASP, four fingers of rock', 'a CENTER', 'the mouth of the ICE CAVE', 'ice sheets', 'TM052, TM131, TM112', 'wild: SNEASEL, SNORUNT, SNOVER, CUBCHOO, BERGMITE, SNOM, CETODDLE, GREAVARD, BRONZONG, GABITE; rare FAFURR, SNOPACH'],
    'GlaseadoIceLake': ['a lake half under ice', 'the gorge to the N, shut', 'the way W to SOCARRAT, shut', 'TM081, TM126', 'wild: DELIBIRD, FROSLASS, ABOMASNOW, GLACEON, CRYOGONAL, VELUZA in the lake; rare ALPICO'],
    'SnowStair': ['four flights of steps', 'TM094', 'wild: SNEASEL, SNORUNT, BEARTIC, MAGNETON, LYCANROC; rare SNOPACH'],
    'GlaseadoSouth': ['the GYM, a CENTER, the piste', 'ruins E', 'three ways N, all shut in turn', 'TM157, TM083, TM135, TM132', 'wild: WEAVILE, GLALIE, ABOMASNOW, CRABOMINABLE, FROSMOTH, CETITAN, SAWSBUCK, GARDEVOIR, GALLADE, KLEFKI; rare FAFURR, ALPICO'],
    'GlaseadoPeak': ['three hills, the peak', 'TM136, TM063', 'wild: ARCTIBAX, FRIGIBAX, AVALUGG, HOUNDSTONE, ZWEILOUS, CETITAN; rare SNOPACH'],
    'GlaseadoEast': ['a stream with two bridges', 'the toll house of RUCHBAH SQUAD', 'TM125, TM003', 'wild: BEARTIC, AVALUGG, SAWSBUCK, MAGNETON, HAUNTER, MISMAGIUS; rare ALPICO'],
    'GlaseadoShore': ['a grey beach', 'the N mouth of the ICE CAVE', 'TM039, TM037, TM026', 'wild: CETODDLE, BERGMITE, DELIBIRD, SPIRITOMB, DRIFBLIM; PINCURCHIN, VELUZA in the sea; rare FAFURR'],
    'IceCave': ['two sheets of ice', 'a pool', 'TM024, TM089', 'wild: CRYOGONAL, GLALIE, FROSLASS, FRIGIBAX, BERGMITE, HAUNTER; rare SNOPACH'],
    'Montenevera': ['the stage', 'the GYM SE, a CENTER N', 'a hill of graves', 'a deli, a shop, two houses', 'COVERT CLOAK, DUSK STONE, TM095'],
    'GlaseadoSouth_Gym': ['a desk, a door in the N wall'], 'GlaseadoSouth_Piste': ['ice, gates, a floor'], 'Montenevera_Gym': ['a desk, a door in the N wall'], 'Montenevera_Graves': ['a court, graves, lanterns'],
    **{k: ROOM for k in ('Montenevera_Deli', 'Montenevera_Supply', 'Montenevera_SingersHouse', 'Montenevera_LanternHouse')},
}
SPOTS = {'GlaseadoWest': ['center', 'grasp'], 'GlaseadoIceLake': ['lake'], 'SnowStair': ['middle'], 'GlaseadoSouth': ['center', 'grusha'], 'GlaseadoPeak': ['peak'], 'GlaseadoEast': ['bridge'], 'GlaseadoShore': ['beach'], 'IceCave': ['pool'], 'Montenevera': ['center', 'stage', 'graves'],
         'GlaseadoSouth_Gym': ['desk'], 'GlaseadoSouth_Piste': ['top'], 'Montenevera_Gym': ['desk'], 'Montenevera_Graves': ['middle']}
ONLY = {'GlaseadoWest': 'the four fingers of the GRASP', 'GlaseadoIceLake': 'the lake half under ice', 'SnowStair': 'four flights of steps, one over the other', 'GlaseadoSouth': 'the hall of the GYM and the piste'}
LEFT_OUT = {}
OWNER = {}
