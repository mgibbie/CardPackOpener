"""The atlas of PALDEA, first part: the SOUTH PROVINCE. CABO POCO, the headland with the lighthouse, INLET GROTTO.

One grid for all parts: CABO POCO's upper left corner is 0, 0; N is less. After the tables of maps stand those of what each must hold."""
from atlas_kit import *

S = 'SOUTH PROVINCE'
LANDS = [S]

# ------------------------------------------------------------ CABO POCO

out('CaboPoco', S, 'village', 44, 40, 'Capo', 'NEMONA\'s villa with its pool and a court for battles above the sea, and one lane of white cobbles that leads to her gate', at=(0, 0),
    shape='a green ledge on a pale cliff, one lane from its SW to its NE; a beach along the whole foot, a canyon of sand up its W side', places=['Cabo Poco'])
out('InletBeach', S, 'field', 32, 30, 'Headland', 'a black mouth in the cliff with the sea running into it', at=(-20, -30),
    shape='a cove between two heads, its beach drawn up to the cave like a tongue', places=['Inlet Grotto beach'])
out('PocoPath', S, 'field', 30, 30, 'Headland', 'the white rail along the edge, and the lighthouse far up the road', at=(12, -30),
    shape='a lane in two lazy bends on a headland, the sea cliff to its E, a slope of broom to its W', places=['Poco Path, south lane'])
out('LighthouseHill', S, 'field', 36, 36, 'Headland', 'a white lighthouse with two dishes, alone on the highest ledge', at=(10, -66),
    shape='three low terraces that climb to the NE, the lane round their foot', places=['Poco Path, lighthouse hill'])
grid('CaboPoco', 'up', 'PocoPath', 33, 3, EARTH)
grid('CaboPoco', 'up', 'InletBeach', 4, 3, SAND)
grid('PocoPath', 'left', 'InletBeach', -12, 5, LEDGE)
grid('PocoPath', 'up', 'LighthouseHill', 24, 3, EARTH)
seam('InletBeach', 'LighthouseHill', 'the cliff over the cove, trees on top')
ONE_WAY = [('PocoPath', 'InletBeach')]
link('ship', 'CaboPoco', 'captain', None, None, None, 'the captain on the beach, the S.S. ANNE out at sea; to and from VERMILION HARBOR in KANTO')
later('CaboPoco', 'Kitakami Road', 'tournament', 'the captain sails to KITAKAMI once the trip list is full')
later('CaboPoco', 'Blueberry Academy, deck', 'muramasa', 'the captain lies to at the school\'s deck once CYRANO has asked for you')
wait('sea-capo', 'CaboPoco', 'South Paldean Sea', 'dondozo', 'left', 35, 3, WATER, 'between two reefs in the SW corner')
neck('nemona1', 'CaboPoco', 'PocoPath', 'NEMONA\'s iron gate, shut; she stands before it', width=3)
neck('grotto', 'CaboPoco', 'InletBeach', 'fallen rock in the gap of a ledge that crosses the canyon; one hops down the ledge to the beach, never up', more='canyon', width=1)
neck('dondozo', 'CaboPoco', 'sea-capo', 'the tide race between the reefs turns every swimmer back', more='sea', width=3)
neck('grotto', 'PocoPath', 'LighthouseHill', 'the lane is gone where the cliff gave way; then planks lie over the gap', width=3)

# ------------------------------------------------------------ INLET GROTTO

out('InletGrotto', S, 'cave', 40, 40, 'Inlet', 'a shaft of sunlight on a ring of pillars, and under it somebody who is hurt', places=['Inlet Grotto'],
    shape='the sea\'s own hall with a pool, a great chamber, and three ledges up its W wall to a hole of daylight')
door('InletBeach', 'grotto-mouth', 'InletGrotto', 'way-out')
door('InletGrotto', 'top', 'LighthouseHill', 'grotto-top')
neck('grotto', 'InletGrotto', 'top', 'a cleft before the last steps that the ride alone can leap, and not before it has eaten', more='leap', width=2)

# ------------------------------------------------------------ rooms

own('CaboPoco', S, 'YourHouse_1F', 'house', 13, 10, 'InHomes', 'a blue-tiled kitchen and a landlady who has set a place for you')
out('CaboPoco_YourHouse_2F', S, 'house', 11, 9, 'InHomes', 'your bed under a round window, and a telephone that charges on the desk')
door('CaboPoco_YourHouse_1F', 'stairs-up', 'CaboPoco_YourHouse_2F', 'stairs')
own('CaboPoco', S, 'FishersHouse', 'house', 11, 9, 'InHomes', 'a net across the whole ceiling, half mended')
own('CaboPoco', S, 'NemonasHouse', 'hall', 24, 16, 'InVilla', 'a staircase for a queen, and forty empty BALLs under glass beside it')
own('LighthouseHill', S, 'LighthouseLab', 'hall', 20, 14, 'InLab', 'a dead screen as wide as the wall, and a child\'s drawing stuck to its frame', places=['Lighthouse lab'], da='lighthouse-door', name='LighthouseLab')
neck('nemona6', 'LighthouseHill', 'lighthouse-door', 'the locked door of the lighthouse; ARVEN brings the key', width=1)

# ------------------------------------------------------------ the road on

wait('area-one', 'LighthouseHill', 'South Province, Area One', 'arven1', 'up', 15, 3, EARTH, 'the gap in the white rail where the lane goes down to the valley')
neck('arven1', 'LighthouseHill', 'area-one', 'ARVEN in the gap of the white rail', width=3)

batch('S1', 'the home coast', 'CaboPoco', 'InletBeach', 'PocoPath')
batch('S2', 'the lighthouse and the grotto', 'LighthouseHill', 'InletGrotto', 'LighthouseLab')
batch('S3', 'the houses of CABO POCO', 'CaboPoco_YourHouse_1F', 'CaboPoco_YourHouse_2F', 'CaboPoco_FishersHouse', 'CaboPoco_NemonasHouse')

# ------------------------------------------------------------ what each must hold

OVER = {('Inlet Grotto beach', 'Cabo Poco'): 'the ledge beside the fallen rock in the canyon: one hops down it from the first, and walks both ways once the rock is gone'}
QUIET = {'CaboPoco': 'a village; the wild ones begin behind the gate'}
HOLDS = {
    'CaboPoco': ['the lane of cobbles from the landlady\'s house in the SW past a small square to NEMONA\'s gate in the NE, two or three wide',
                 'SW: your lodging, a house with an upper floor (TM049 on its roof), a garden with a white fence; a second house; the square with a well of flowers, benches, lamps',
                 'NE: the villa (10 x 7) with a hedged garden, a pool, parasols, and on the beach side the battle court (10 x 6), whose S edge looks over the sea; the staff of the house at the gate',
                 'the beach along the S and up the W side: palms, parasols, boulders; a stair from the ledge; the captain; the S.S. ANNE is said to lie out of sight',
                 'GREAT BALL, POTION, ANTIDOTE; a rare thing on an islet with one palm, by SURF'],
    'InletBeach': ['the ledges one jumps down from POCO PATH at its E side', 'the cave\'s mouth in the N, a runnel of sea water beside it', 'one way on besides the cave: the canyon S',
                   'wild: WIGLETT and WINGULL on the sand, tall dune grass'],
    'PocoPath': ['the lane from NEMONA\'s gate N, 3 wide, with a white rail where the cliff drops to the sea in the E', 'yellow flowers and broom, three fields of tall grass beside the lane, umbrella pines on the land side',
                 'the broken edge in the N: fallen cliff, planks [the open form]', 'a place to jump down W to the cove', 'TM and a hidden thing off the lane', 'wild: HOPPIP, FLETCHLING, SCATTERBUG, LECHONK, TAROUNTULA, PAWMI; rare CHYINMUNK, PUPSEA in tall grass'],
    'LighthouseHill': ['the lighthouse on the top terrace in the NE, one flight of steps to it, room for a battle before its door', 'the hole where the grotto comes out, in the W under a low cliff', 'the lane from the S border round the foot of the terraces to the gap in the rail in the N',
                       'TM096 behind the tower, NUGGET on a side ledge', 'wild: the same as on the lane, tall grass on the lower two terraces'],
    'InletGrotto': ['S: the sea mouth with a pool; middle: the great chamber with pillars, light from a hole in the roof, the hurt ride lies in the light', 'W wall: three ledges up, steps between them; N: the hole of daylight', 'TM151 on a high shelf in the NE of the chamber, DUSK BALL, ULTRA BALL, REVIVE',
                    'wild: DIGLETT, PSYDUCK, HOUNDOUR, PAWNIARD, YUNGOOS, GUMSHOOS; rare REBBLE, PRIVATYKE in the pool'],
    'CaboPoco_YourHouse_1F': ['kitchen with blue tiles, a long table laid for two, the landlady; stairs up'],
    'CaboPoco_YourHouse_2F': ['a bed that heals, a desk with the telephone, a round window to the sea'],
    'CaboPoco_FishersHouse': ['an old fisher and his net; a table, a stove'],
    'CaboPoco_NemonasHouse': ['hall with a wide stair (roped off above), the case of BALLs, a long sofa, two of the household; a garden door is painted only'],
    'LighthouseLab': ['dusty desk, the great screen, shelves, a small bed and toys behind a curtain, MABOSSTIFF\'s basket; room for a battle in the middle'],
}
SPOTS = {
    'CaboPoco': ['wake', 'clavell', 'nemona', 'court', 'gate-staff', 'landlady', 'roof-tm', 'islet'],
    'InletBeach': ['landing', 'ride-fallen'],
    'PocoPath': ['nemona', 'edge-view'],
    'LighthouseHill': ['arven', 'arven-door', 'tower-ladder'],
    'InletGrotto': ['ride', 'houndoom', 'pillar-tm'],
    'CaboPoco_YourHouse_1F': ['landlady', 'your-place'],
    'CaboPoco_YourHouse_2F': ['bed', 'telephone'],
    'CaboPoco_FishersHouse': ['fisher'],
    'CaboPoco_NemonasHouse': ['nemona', 'steward', 'ball-case'],
    'LighthouseLab': ['arven', 'screen', 'drawing'],
}
ONLY = {}
LEFT_OUT = {'a harbour in CABO POCO': 'the real place has none; the captain stands on the beach'}
OWNER = {'the first maps\' names': 'POCO PATH is two maps, the lane and the lighthouse hill, so that the broken edge is a neck between them'}
