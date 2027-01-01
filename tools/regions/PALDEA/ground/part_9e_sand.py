"""The atlas of PALDEA, fourteenth part: the ASADO DESERT, WEST PROVINCE, AREA TWO, and PORTO MARINADA. The grid is part_1_south's."""
from atlas_kit import *

W, A, P = 'WEST PROVINCE', 'ASADO DESERT', 'PORTO MARINADA'
LANDS = [A, P]
W2, AS, PM = 'West Province, Area Two', 'Asado Desert', 'Porto Marinada'

out('AsadoEast', A, 'field', 60, 50, 'Asado', 'sand between walls of red rock, and broken pillars in a row', at=(-235, -322),
    shape='three islands of red rock with lanes of sand between, a ruin N, the watch tower E', places=[AS])
out('AsadoWest', A, 'field', 60, 60, 'Asado', 'a ring of tracks as wide as a street, going round and round one rock', at=(-295, -322),
    shape='a round plain with one great rock in the middle, red cliffs on all sides, ribs in the sand', places=[AS])
out('Cliffs', W, 'field', 60, 50, 'Windcliff', 'wind that never stops, and a ringed hill with a hole in it', at=(-190, -372),
    shape='a ringed hill E of the middle with a mouth in its S face, the road round its foot', places=[W2])
out('RoundBay', W, 'field', 40, 50, 'Windcliff', 'a bay as round as a plate, a fall at its back', at=(-230, -372),
    shape='a round bay in the NW with sand round it, a shelf with a fall E of it, the road S', places=[W2])
out('ColonnadeHollow', W, 'cave', 40, 40, 'Hollow', 'pillars of rock that hold up nothing but the sky', at=None,
    shape='a round hall with a ring of pillars, sun in the middle, a pool behind', places=['Colonnade Hollow'])
out('PortoMarinada', P, 'town', 40, 40, 'Marinada', 'gulls, ropes, and a voice from the hall that counts up and up', at=(-270, -362),
    shape='a hall in the middle, a quay W of it with boats, a basin S, the lighthouse N', places=[PM])

take('asado-east', 'AsadoEast')
take('asado-south', 'AsadoEast')
take('west-two', 'Cliffs')
grid('AsadoWest', 'right', 'AsadoEast', -298, 6, SAND)
grid('Cliffs', 'left', 'RoundBay', -342, 6, GRASS)
grid('RoundBay', 'left', 'PortoMarinada', -345, 6, GRASS)
grid('Cliffs', 'down', 'AsadoEast', -183, 3, EARTH)
neck('larry', 'Cliffs', 'AsadoEast', 'a warden of the League on the last green: something tears round in the sand', more='north', width=3)
grid('PortoMarinada', 'down', 'AsadoWest', -252, 3, EARTH)
neck('larry', 'PortoMarinada', 'AsadoWest', 'a warden of the League at the S gate of the port', more='port', width=3)
seam('RoundBay', 'AsadoEast', 'the red cliff over the desert')
seam('Cliffs', 'Cascarrafa', 'the city wall, trees along it')
seam('AsadoEast', 'PortoMarinada', 'the red cliff behind the port')
seam('Cliffs', 'RiverMoor', 'the river between the two moors')
door('Cliffs', 'hollow', 'ColonnadeHollow', 'way')
wait('lake-bridge', 'Cliffs', 'Casseroya South shore', 'eri', 'up', 28, 3, EARTH, 'the W bridge of the lake')
neck('eri', 'Cliffs', 'lake-bridge', 'CAPH SQUAD\'s barricade before the bridge', more='bridge', width=3)
wait('sea-bay', 'RoundBay', 'West Paldean Sea', 'dondozo', 'left', 4, 3, WATER, 'out of the bay, between two rocks')
neck('dondozo', 'RoundBay', 'sea-bay', 'the swell in the mouth of the bay turns every swimmer back', more='bay', width=3)
wait('sea-port', 'PortoMarinada', 'West Paldean Sea', 'dondozo', 'left', 22, 3, WATER, 'out of the port, past the red buoy')
neck('dondozo', 'PortoMarinada', 'sea-port', 'a chain of floats across the mouth of the port: no swimmers', more='harbour', width=3)
later('AsadoWest', 'West Paldean Sea', 'dondozo', 'its sea side is a cliff: by PORTO MARINADA')

own('PortoMarinada', P, 'Auction', 'roof', 24, 20, 'Marinada', 'a stone floor wet from ice, a desk, a hammer, and hands in the air', name='PortoMarinada_Auction', da='auction-door')
MAPS[full('PortoMarinada_Auction')]['shape'] = 'a stone floor with stalls on both sides and the block N, the way in S'
shared('PortoMarinada', P, 'Deli', 'FOOD_SHOP')
shared('PortoMarinada', P, 'Supply', 'GOODS_SHOP')
shared('PortoMarinada', P, 'QuayFlat', 'FLAT')
shared('PortoMarinada', P, 'FishersHouse', 'HOME')

batch('C1', 'the ASADO DESERT', 'AsadoEast', 'AsadoWest')
batch('C2', 'AREA TWO', 'Cliffs', 'RoundBay', 'ColonnadeHollow')
batch('C3', 'PORTO MARINADA', 'PortoMarinada', 'PortoMarinada_Auction', 'PortoMarinada_Deli', 'PortoMarinada_Supply', 'PortoMarinada_QuayFlat', 'PortoMarinada_FishersHouse')

OVER = {}
QUIET = {'PortoMarinada': 'a town', 'PortoMarinada_Auction': 'a market hall'}
ROOM = ['the shared room']
HOLDS = {
    'AsadoEast': ['a ruin N, half under the sand', 'a CENTER by the E gate, a watch tower', 'three islands of red rock', 'TM050, TM042, TM087, TM133', 'wild: CACNEA, SANDILE, SILICOBRA, LARVESTA, BRAMBLIN, CAPSAKID, NACLI, CHARCADET, TINKATINK, PHANPY, RUFFLET; rare SHEEBIT'],
    'AsadoWest': ['the round plain of the TITAN', 'a great rock in the middle', 'ribs in the sand', 'the prize of the League', 'TM024, TM090, TM066', 'wild: CACTURNE, HIPPOPOTAS, HIPPOWDON, SANDACONDA, RELLOR, ORTHWORM, STONJOURNER, DONPHAN, LARVITAR, FLITTLE, ESPATHRA; rare SAHARASCAL, DORSOIL'],
    'Cliffs': ['a ringed hill, the mouth of the COLONNADE HOLLOW', 'the S edge over the desert, a warden, 3 wide', 'the W bridge of the lake, barred', 'TM080, TM033, TM126', 'wild: TAUROS of PALDEA, DITTO, CHANSEY, FLAAFFY, MURKROW, GIRAFARIG, TROPIUS, BAGON, NOIBAT, FALINKS, MASCHIFF; rare FAWNIFER'],
    'RoundBay': ['a round bay, sand round it', 'a shelf with a fall', 'a CENTER for the port', 'TM137, TM041', 'wild: SLOWPOKE, AZUMARILL, FLOATZEL, CROAGUNK, CRABRAWLER, SANDYGAST, PINCURCHIN, WUGTRIO, FINIZEN, FLAMIGO; rare SOLOTL'],
    'ColonnadeHollow': ['a ring of pillars', 'a pool N', 'a stake, one of eight', 'TM118', 'wild: GABITE, SALANDIT, GLIMMET, NOIBAT, DREEPY, ROTOM; rare SOLOTL'],
    'PortoMarinada': ['the auction hall', 'the lighthouse N', 'a quay with boats and cranes', 'a deli, a shop, two houses', 'two gates: E, and S with a warden, 3 wide'],
    'PortoMarinada_Auction': ['stalls, a block, a desk'],
    **{k: ROOM for k in ('PortoMarinada_Deli', 'PortoMarinada_Supply', 'PortoMarinada_QuayFlat', 'PortoMarinada_FishersHouse')},
}
SPOTS = {'AsadoEast': ['center', 'ruin'], 'AsadoWest': ['titan'], 'Cliffs': ['hill'], 'RoundBay': ['center', 'sand'], 'ColonnadeHollow': ['stake'], 'PortoMarinada': ['kofu', 'quay'], 'PortoMarinada_Auction': ['block']}
ONLY = {}
LEFT_OUT = {}
OWNER = {}
