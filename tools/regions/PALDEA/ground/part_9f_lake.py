"""The atlas of PALDEA, fifteenth part: CASSEROYA LAKE and the SOCARRAT TRAIL. The grid is part_1_south's."""
from atlas_kit import *

C, S = 'CASSEROYA LAKE', 'SOCARRAT TRAIL'
LANDS = [C, S]
SS, IS, WH, CF, SO = 'Casseroya South shore', 'Casseroya Islands', 'Casseroya West headlands', 'Casseroya Falls', 'Socarrat Trail'
SLOPE = 'Glaseado West slope'

out('CasseroyaShore', C, 'field', 70, 44, 'Casseroya', 'a shore road with nothing but blue on one side', at=(-200, -416),
    shape='the lake along the N, one road from the bridge S to the moor E, the watch tower on a spit', places=[SS])
out('CasseroyaIslands', C, 'field', 60, 50, 'Casseroya', 'a rock like an egg-timer on an island of its own, and something large that shouts', at=(-200, -466),
    shape='a great island with a hill in the middle, six small ones round it, the egg-timer NE', places=[IS, "The Titan's island"])
out('CasseroyaHeadlands', C, 'field', 40, 74, 'Casseroya', 'two green heads in the water, and the open sea behind them', at=(-240, -466),
    shape='two large islands N and S with a strait between them that leads to the sea', places=[WH])
out('CasseroyaFalls', C, 'field', 70, 50, 'Lakefalls', 'spray in the face from a wall of white water', at=(-140, -466),
    shape='three falls side by side from a high ledge NE, a pool that runs W into the lake, a path round it', places=[CF])
out('Socarrat', S, 'field', 120, 36, 'Socarrat', 'rocks wound like shells in a wood without a sound', at=(-240, -502),
    shape='a green lowland W, a bare massif in the middle with a loop path round it, snow E', places=[SO])

take('lake-bridge', 'CasseroyaShore')
take('lake-shore', 'CasseroyaShore')
grid('CasseroyaShore', 'up', 'CasseroyaIslands', -190, 20, WATER)
grid('CasseroyaShore', 'up', 'CasseroyaFalls', -138, 6, GRASS)
grid('CasseroyaIslands', 'right', 'CasseroyaFalls', -450, 16, WATER)
grid('CasseroyaIslands', 'left', 'CasseroyaHeadlands', -444, 10, WATER)
grid('CasseroyaHeadlands', 'up', 'Socarrat', -224, 6, GRASS)
grid('CasseroyaFalls', 'up', 'Socarrat', -128, 6, GRASS)
seam('CasseroyaShore', 'CasseroyaHeadlands', 'willows over the strait')
seam('CasseroyaShore', 'RoundBay', 'trees over the bay')
seam('CasseroyaIslands', 'Socarrat', 'the sheer shore under the trail')
seam('CasseroyaFalls', 'RiverMoor', 'the cliff over the river of the moor')
wait('slope-falls', 'CasseroyaFalls', SLOPE, 'eri', 'right', 24, 3, EARTH, 'the path up to the snow')
neck('eri', 'CasseroyaFalls', 'slope-falls', 'the path beside the falls is iced over from above; CAPH SQUAD\'s ropes', more='falls', width=3)
wait('slope-trail', 'Socarrat', SLOPE, 'eri', 'right', 15, 3, EARTH, 'into the snow')
neck('eri', 'Socarrat', 'slope-trail', 'a drift on the trail, and CAPH SQUAD\'s ropes across it', more='trail', width=3)
wait('sea-lake', 'CasseroyaHeadlands', 'West Paldean Sea', 'dondozo', 'left', 35, 3, WATER, 'the strait between the heads')
neck('dondozo', 'CasseroyaHeadlands', 'sea-lake', 'the race in the strait turns every swimmer back', more='strait', width=3)
later('Socarrat', 'West Paldean Sea', 'dondozo', 'its shores are cliffs: by the strait of the headlands')
later('Socarrat', 'North Paldean Sea', 'dondozo', 'its shores are cliffs: by the N shore of GLASEADO')
later('CasseroyaFalls', 'North Province, Area Three', 'eri', 'over the ice lake above the falls')

shared('Socarrat', S, 'GroundblightShrine', 'TREASURE_SHRINE')
MAPS[full('Socarrat_GroundblightShrine')]['places'] = ['Groundblight Shrine']

batch('D1', 'the lake, S', 'CasseroyaShore', 'CasseroyaIslands')
batch('D2', 'the lake, W and E', 'CasseroyaHeadlands', 'CasseroyaFalls')
batch('D3', 'the SOCARRAT TRAIL', 'Socarrat', 'Socarrat_GroundblightShrine')

OVER = {('Glaseado North shore', 'Socarrat Trail'): 'over the W slope and its ice lake'}
QUIET = {'Socarrat_GroundblightShrine': 'only TING-LU sleeps here, and the stakes decide when'}
ROOM = ['the shared room']
HOLDS = {
    'CasseroyaShore': ['a road along the lake', 'a CENTER', 'the watch tower on a spit', 'two bridges, one S, one E, barred until ERI falls', 'TM162, TM168, TM078', 'wild: CHANSEY, SCYTHER, SWALOT, SKUNTANK, TOXICROAK, GOGOAT, HAWLUCHA, SLIGGOO, KILOWATTREL, HOUNDSTONE; GYARADOS, VELUZA, DREDNAW in the lake; rare LUMINAY'],
    'CasseroyaIslands': ['the great island with a hill', 'the island of the TITAN with the egg-timer rock', 'small islands, each with one thing on it', 'two stakes', 'TM164, TM098, TM141', 'wild: DONDOZO, TATSUGIRI, GOLDUCK, GASTRODON, DRAGONAIR, VAPOREON, BELLIBOLT, FLAMIGO; rare AQUALISK, SNAELSTROM'],
    'CasseroyaHeadlands': ['two heads and the strait', 'ruins NW', 'a beach SW', 'LIFE ORB', 'TM076, TM002', 'wild: VENOMOTH, FORRETRESS, ALTARIA, STARAPTOR, BRONZONG, DRAKLOAK; SLOWBRO, AZUMARILL in the water; rare LUMINAY'],
    'CasseroyaFalls': ['three falls and a pool', 'a causeway over the narrows', 'the way up to the snow, barred', 'TM160, TM058', 'wild: TROPIUS, BERGMITE, AVALUGG, COPPERAJAH, HAWLUCHA, GOGOAT; DRATINI, DREDNAW in the pool; rare SNAELSTROM'],
    'Socarrat': ['a massif with a loop path', 'shell rocks and a ruin W', 'the GROUNDBLIGHT SHRINE', 'snow at the E end', 'TM087, TM105, TM028', 'wild: RAICHU, SUDOWOODO, HERACROSS, SLAKING, SAWSBUCK, AMOONGUSS, LURANTIS, SPIDOPS, GRAFAIAI, TOEDSCRUEL, TINKATUFF; rare NOHFACE, EMBIRCH'],
    'Socarrat_GroundblightShrine': ROOM,
}
SPOTS = {'CasseroyaShore': ['center', 'tower'], 'CasseroyaIslands': ['titan', 'great-island'], 'CasseroyaHeadlands': ['ruin'], 'CasseroyaFalls': ['falls'], 'Socarrat': ['massif', 'ruin']}
ONLY = {}
LEFT_OUT = {}
OWNER = {}
