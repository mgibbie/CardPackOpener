"""The atlas of RANSEI, eighth part: the Infinite Tower over DRAGNOR and the seven places of legend that open when it has been climbed (sections 5.3 and 6.3 of the plan).

What the plan does not name and this part adds: the three slabs of the Mystery Rock lie on one map, with the hollow rock on the last of them; the doors that hold until the tower is done are marked
`choke-tower-..` on the maps they stand on."""
from atlas_kit import *

LANDS = []


def legend(a, da, b, db, what, more):
    """a door of a drawn map to a place of legend, shut until the tower is done"""
    door(a, da, b, db)
    neck('tower', a, da, what, more=more, width=1)


# ------------------------------------------------------------ the Infinite Tower

D, W = 'DRAGNOR', ['The Infinite Tower']
FLOORS = [('InfiniteTower', 20, 20, 'seventeen dark banners, and no wind that moves them', 'one broad floor with a row of banners down either side'),
          ('InfiniteTower', 20, 20, 'a stage whose slabs never lie twice in one place', 'a round stage in the middle, five small slabs round it'),
          ('TowerNight', 20, 20, 'slabs in the dark, and one light that is always on the next', 'a crooked line of seven slabs, black on black'),
          ('TowerRoofs', 20, 20, 'roofs with no house under them', 'four roofs of violet tiles at the corners, a fifth in the middle'),
          ('InfiniteTower', 20, 20, 'water that falls upward and comes down warm', 'a quiet floor like a flower, a basin in its heart'),
          ('NixtormGarden', 20, 20, 'a bridge of ice that hums in the wind', 'one long floor of ice between two small blocks'),
          ('Aurora', 20, 20, 'AURORA on the day you came, and nobody in it', 'a street, a field of rice, one house, sharp at the edges as a picture'),
          ('TowerGates', 20, 20, 'seventeen doors that stand in the open air', 'three steps of slabs, a row of doors on each'),
          ('TowerLight', 30, 30, 'a place so white that one casts no shadow', 'a great round of white and gold, pillars all about it')]
for _k, (_s, _w, _h, _m, _f) in enumerate(FLOORS, 1):
    out('InfiniteTower_%dF' % _k, D, 'roof', _w, _h, _s, _m, places=W, shape=_f)
    if _k > 1:
        door('InfiniteTower_%dF' % (_k - 1), 'up', 'InfiniteTower_%dF' % _k, 'down')
out('InfiniteTower_Roof', D, 'roof', 32, 24, 'InfiniteTower', 'broken pillars, and the whole sky going round them', places=W, shape='one broad bare roof with its edge broken off on three sides')
door('InfiniteTower_9F', 'up', 'InfiniteTower_Roof', 'down')
door('DragnorCastle_Roof', 'beam-ring', 'InfiniteTower_1F', 'way-out')
neck('dragnor', 'DragnorCastle_Roof', 'beam-ring', 'bare air, until seventeen beams meet at the mast and a ring comes down', more='beam', width=1)

# ------------------------------------------------------------ the seven places of legend

out('MysteriousRuins_Hall', 'AURORA', 'cave', 20, 30, 'SunkenRuins', 'two rows of pillars, each sunk a little deeper than the last', places=['Mysterious Ruins'])
out('MysteriousRuins_Ring', 'AURORA', 'cave', 24, 24, 'SunkenRuins', 'seventeen worn signs in a ring round an altar', places=['Mysterious Ruins'])
door('MysteriousRuins_Hall', 'up', 'MysteriousRuins_Ring', 'way-out')
legend('AuroraRavine_FallCave', 'old-door', 'MysteriousRuins_Hall', 'way-out', 'the old stone door behind the fall, without a handle', 'ruins')

out('ShrineOfTruth_Stair', 'IGNIS', 'cave', 12, 30, 'WhiteShrine', 'white fires that go on one by one as you climb', places=['Shrine of Truth'])
out('ShrineOfTruth', 'IGNIS', 'cave', 20, 20, 'WhiteShrine', 'five doors with a ring and five with a bar', places=['Shrine of Truth'])
door('ShrineOfTruth_Stair', 'up', 'ShrineOfTruth', 'way-out')
legend('IgnisCave_B1F', 'bronze', 'ShrineOfTruth_Stair', 'way-out', 'the door of bronze, hot to the hand', 'truth')

out('ExpanseOfIdeals', 'VIOLIGHT', 'cave', 40, 40, 'BlackGlass', 'black glass to the end of sight, and lightning under it', places=['Expanse of Ideals'])
legend('ViolightFloatingRock', 'last-plate', 'ExpanseOfIdeals', 'way-out', 'a plate on the last slab, without a light in it', 'ideals')

out('MysteryRock', 'ILLUSIO', 'roof', 32, 32, 'DreamRock', 'your own steps, which come after you a moment late', places=['Mystery Rock'], shape='three broad slabs on a bent line, a hollow rock on the last')
out('MysteryRock_Inside', 'ILLUSIO', 'cave', 20, 20, 'MachineRock', 'machines that nobody of this land built', places=['Mystery Rock'])
door('MysteryRock', 'hollow', 'MysteryRock_Inside', 'way-out')
legend('IllusioFloatingRock', 'edge-plate', 'MysteryRock', 'way-out', 'a plate at the edge, dark as a shut eye', 'mystery')

out('AncientCave_1F', 'TERRERA', 'cave', 40, 30, 'BoneCave', 'a horned skull as large as a house, its mouth open', places=['Ancient Cave'])
out('AncientCave_B1F', 'TERRERA', 'cave', 30, 30, 'BoneCave', 'three pits, and three boulders that fit them', places=['Ancient Cave'])
out('AncientCave_B2F', 'TERRERA', 'cave', 24, 24, 'BoneCave', 'an island in the lava with the marks of a great sleeper', places=['Ancient Cave'])
door('AncientCave_1F', 'down', 'AncientCave_B1F', 'up')
door('AncientCave_B1F', 'down', 'AncientCave_B2F', 'up')
legend('Terrera', 'pit-step', 'AncientCave_1F', 'way-out', 'the lowest step of the open pit, which still holds', 'ancient')

out('ShrineOfResolve_Corridor', 'VALORA', 'cave', 12, 40, 'SevenLights', 'a line of cold light that runs ahead of you', places=['Shrine of Resolve'])
out('ShrineOfResolve', 'VALORA', 'cave', 24, 20, 'SevenLights', 'seven dots in the floor, and one right way to press them', places=['Shrine of Resolve'])
door('ShrineOfResolve_Corridor', 'seven-dots', 'ShrineOfResolve', 'way-out')
legend('Valora', 'deep-lift', 'ShrineOfResolve_Corridor', 'way-out', 'a lift that goes no lower than the street', 'resolve')

out('IcyPeak', 'NIXTORM', 'roof', 20, 40, 'FrostPeak', 'two slides, one above the other, and the wind on both', places=['Icy Peak'], shape='a steep climb in three shelves between walls of blue needles')
out('IcyPeak_Top', 'NIXTORM', 'roof', 20, 16, 'FrostPeak', 'a crown of blue needles over the whole of the land', places=['Icy Peak'], shape='a small round top, needles all about it, open to the S')
door('IcyPeak', 'up', 'IcyPeak_Top', 'down')
legend('NixtormSnowyMountain_Shelf', 'cleft', 'IcyPeak', 'way-down', 'the cleft in the N wall, full of ice', 'peak')

ONE_WAY = []
batch('P1', 'the ruins and the shrine of truth', 'MysteriousRuins_Hall', 'MysteriousRuins_Ring', 'ShrineOfTruth_Stair', 'ShrineOfTruth')
batch('P2', 'the black glass and the mystery rock', 'ExpanseOfIdeals', 'MysteryRock', 'MysteryRock_Inside')
batch('P3', 'the ancient cave', 'AncientCave_1F', 'AncientCave_B1F', 'AncientCave_B2F')
batch('P4', 'the shrine of resolve and the icy peak', 'ShrineOfResolve_Corridor', 'ShrineOfResolve', 'IcyPeak', 'IcyPeak_Top')
batch('P5', 'the infinite tower, floors 1 to 5', *['InfiniteTower_%dF' % k for k in range(1, 6)])
batch('P6', 'the infinite tower, floors 6 to 9 and the roof', *['InfiniteTower_%dF' % k for k in range(6, 10)], 'InfiniteTower_Roof')

# ------------------------------------------------------------ what each must hold

OVER = {}
QUIET = {**{'InfiniteTower_%dF' % k: 'the tower has no wild ones' for k in range(1, 10)}, 'InfiniteTower_Roof': 'the tower has no wild ones',
         **dict.fromkeys(('MysteriousRuins_Hall', 'MysteriousRuins_Ring', 'ShrineOfTruth_Stair', 'ShrineOfTruth', 'ExpanseOfIdeals', 'MysteryRock', 'MysteryRock_Inside', 'AncientCave_1F', 'AncientCave_B1F', 'AncientCave_B2F',
                          'ShrineOfResolve_Corridor', 'ShrineOfResolve', 'IcyPeak', 'IcyPeak_Top'), 'a place of legend has no wild ones')}
HOLDS = {
    'InfiniteTower_1F': ['seventeen banners'], 'InfiniteTower_2F': ['the stage, slabs that move'], 'InfiniteTower_3F': ['seven slabs, lights'], 'InfiniteTower_4F': ['five roofs, springboards'], 'InfiniteTower_5F': ['the spring, the box machine'],
    'InfiniteTower_6F': ['the bridge of ice'], 'InfiniteTower_7F': ['a street, rice, a house, nobody'], 'InfiniteTower_8F': ['seventeen doors'], 'InfiniteTower_9F': ['the round place, the altar'], 'InfiniteTower_Roof': ['broken pillars, room for a battle'],
    'MysteriousRuins_Hall': ['pillars half sunk', 'RARE CANDY'], 'MysteriousRuins_Ring': ['seventeen signs in a ring, the altar', 'hidden MAX REVIVE'],
    'ShrineOfTruth_Stair': ['white fires on both sides', 'HEAT ROCK'], 'ShrineOfTruth': ['five pairs of doors', 'FLAME ORB'],
    'ExpanseOfIdeals': ['rods for the lightning, cracks full of light', 'LIGHT CLAY; hidden THUNDERSTONE'],
    'MysteryRock': ['three slabs, the hollow rock', 'hidden STAR PIECE'], 'MysteryRock_Inside': ['machines, tanks, cables', 'TWISTEDSPOON'],
    'AncientCave_1F': ['the skull, ribs, lava', 'RED SHARD; hidden HARD STONE'], 'AncientCave_B1F': ['three pits, three boulders (STRENGTH)', 'RED SHARD'], 'AncientCave_B2F': ['the island in the lava', 'SOFT SAND'],
    'ShrineOfResolve_Corridor': ['the line of light, the door with seven dots', 'IRON BALL'], 'ShrineOfResolve': ['seven dots in the floor', 'METAL COAT'],
    'IcyPeak': ['two slides, needles', 'ICY ROCK'], 'IcyPeak_Top': ['the crown of needles', 'NEVERMELTICE'],
}
SPOTS = {'InfiniteTower_2F': ['okuni'], 'InfiniteTower_4F': ['hanzo'], 'InfiniteTower_5F': ['spring'], 'InfiniteTower_6F': ['keiji'], 'InfiniteTower_8F': ['tadakatsu'], 'InfiniteTower_9F': ['arceus'], 'InfiniteTower_Roof': ['nobunaga'],
         'MysteriousRuins_Ring': ['legend'], 'ShrineOfTruth': ['legend'], 'ExpanseOfIdeals': ['legend'], 'MysteryRock_Inside': ['legend'], 'AncientCave_B2F': ['legend'], 'ShrineOfResolve': ['legend'], 'IcyPeak_Top': ['legend']}
ONLY = {}
LEFT_OUT = {}
OWNER = {}
