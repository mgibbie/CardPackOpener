"""The atlas of GALAR, second part: THE OPEN LANDS (Parts 2 to 4 of Plans/regions/GALAR.md): the Wild Area, the Isle of Armor, the Crown Tundra.
Read by atlas_make.py; the tools are in atlas_kit.py, what each map must hold in atlas_holds_wild.py. Places, people and what lies where come from
the notes; sizes and how things lie in a map are ours.

North is up. Each land is ONE country on one planning grid: its zones are joined edge to edge without doors, with wide openings, but for the choke
points, whose gaps are three tiles or less. A zone too large for one map is laid out as two or three, joined as wide as they can be. Only caves,
houses, the tunnel's desert and the peak hang on doors.
  1 the Wild Area with MEETUP SPOT and the lower town of MOTOSTOKE     2 the Isle with its seas     3 the Tundra
  4 COURAGEOUS CAVERN     5 the peak of the Tundra     6 FRIGID SEA with THREE-POINT PASS"""
from atlas_kit import *

TRI = 'a student of the dojo with a white rope'
PACK = 'the gap in the reef, where a pack of SHARPEDO turns every rider back'
BIKE = 'water without a landing place: it wants the ROTOM BIKE that floats'
ROPED = 'lies behind the white ropes of the third trial'
BEYOND = 'open sea behind the SHARPEDO'

COMMON.update({
    'WATERS_FLOOR': (15, 12, 'building', drawn('Dojotowers'), 'a bare blue court between candles, the next student, and a stair up'),
    'DARKNESS_FLOOR': (15, 12, 'building', drawn('Dojotowers'), 'a bare red court between candles, the next student, and a stair up'),
})

# ================================================================ 1 THE WILD AREA

G_, H_ = drawn('Lakeland'), drawn('Wilds')
out('RollingFields', 'ROLLING FIELDS', 'wild place', 94, 46, G_, 'flower hills under a huge sky, chimneys on the horizon, and an ONIX by the trees that is far too strong for you', (0, 250))
out('DappledGrove', 'DAPPLED GROVE', 'wild place', 44, 96, drawn('Lakewood'), 'a dark wood with coins of light on its floor and a berry tree in every clearing', (-44, 196))
out('WestLakeAxewell', 'WEST LAKE AXEWELL', 'wild place', 44, 54, G_, 'a long lake with a wooden bridge at its N end', (0, 196))
out('WatchtowerRuins', 'WATCHTOWER RUINS', 'wild place', 58, 44, drawn('Lakeruins'), 'the stump of a round tower on a misty hill, and things that float round it', (-14, 152))
out('EastLakeAxewell', 'EAST LAKE AXEWELL', 'wild place', 60, 60, drawn('Lakewall'), 'the brick wall of MOTOSTOKE and its great steps above a round lake', (44, 154))
out('EastLakeAxewell_SouthShore', 'EAST LAKE AXEWELL', 'wild place', 34, 36, G_, 'a steep green bank with the island of the lake right before you, and no boat', (70, 214))
out('AxewsEye', 'AXEW\'S EYE', 'wild place', 26, 36, drawn('Lakewall'), 'one great tree on a round green island: the pupil in the eye of the lake', (44, 214))
out('SouthLakeMiloch', 'SOUTH LAKE MILOCH', 'wild place', 56, 54, G_, 'sandy shores bent round a lake, with a small bridge across its neck', (94, 250))
out('NorthLakeMiloch', 'NORTH LAKE MILOCH', 'wild place', 66, 54, drawn('Lakewall'), 'reeds, a cliff, and a barred gate before a wooden bridge: the other half of the country behind it', (104, 196))
out('GiantsSeat', 'GIANT\'S SEAT', 'wild place', 46, 46, drawn('Lakeseat'), 'a leaning stone as high as a house, shaped like a chair', (150, 250))
out('MotostokeRiverbank', 'MOTOSTOKE RIVERBANK', 'wild place', 48, 50, drawn('Riverbank'), 'a railway viaduct marching over a green valley, and pipes as thick as a man in the town wall', (112, 146))
out('BridgeField', 'BRIDGE FIELD', 'wild place', 66, 62, drawn('Bridgefield'), 'the legs of the ROUTE 5 bridge standing like giants in the long grass, a nursery between them', (104, 84))
out('StonyWilderness', 'STONY WILDERNESS', 'wild place', 80, 54, H_, 'standing rocks in dry grass, a red pit glowing behind every other one', (106, 30))
out('GiantsCap', 'GIANT\'S CAP', 'wild place', 46, 56, H_, 'a hill with a rock on top like a mushroom', (80, -26))
out('DustyBowl', 'DUSTY BOWL', 'wild place', 40, 56, drawn('Dusty'), 'a stone arch in a bowl of red sand, half gone in the storm', (126, -26))
out('GiantsMirror', 'GIANT\'S MIRROR', 'wild place', 46, 56, drawn('Mirror'), 'a stone bending over a still pond to look at itself', (166, -26))
out('HammerlockeHills', 'HAMMERLOCKE HILLS', 'wild place', 118, 36, drawn('Outrage'), 'steps and slopes rising to the dragon gate of a castle', (80, -62))
out('LakeOfOutrage', 'LAKE OF OUTRAGE', 'wild place', 52, 80, drawn('Outrage'), 'a ring of stones on green hills behind the water, and the strongest POKéMON of the land in it', (28, -56))

move('MeetupSpot', (20, 296))
move('Motostoke', (46, 112))
take('rolling-fields', 'RollingFields')
take('axewell', 'EastLakeAxewell')

grid('RollingFields', 'left', 'DappledGrove', 258, 24, TURF)
grid('RollingFields', 'up', 'WestLakeAxewell', 8, 28, TURF)
grid('RollingFields', 'up', 'EastLakeAxewell_SouthShore', 72, 20, TURF)
grid('RollingFields', 'right', 'SouthLakeMiloch', 262, 26, TURF)
grid('DappledGrove', 'right', 'WestLakeAxewell', 210, 26, TURF)
grid('DappledGrove', 'up', 'WatchtowerRuins', -12, 10, TURF)
grid('WestLakeAxewell', 'up', 'WatchtowerRuins', 10, 22, TURF)
grid('WestLakeAxewell', 'right', 'EastLakeAxewell', 198, 14, TURF)
grid('WatchtowerRuins', 'right', 'EastLakeAxewell', 172, 4, TURF)
grid('EastLakeAxewell', 'down', 'EastLakeAxewell_SouthShore', 72, 20, TURF)
grid('EastLakeAxewell', 'down', 'AxewsEye', 46, 22, SEA)
grid('EastLakeAxewell_SouthShore', 'left', 'AxewsEye', 218, 22, SEA)
grid('EastLakeAxewell_SouthShore', 'down', 'SouthLakeMiloch', 95, 8, TURF)
grid('EastLakeAxewell', 'right', 'NorthLakeMiloch', 199, 13, TURF)
grid('SouthLakeMiloch', 'up', 'NorthLakeMiloch', 110, 24, TURF)
grid('SouthLakeMiloch', 'right', 'GiantsSeat', 262, 24, TURF)
grid('GiantsSeat', 'up', 'NorthLakeMiloch', 152, 14, TURF)
grid('NorthLakeMiloch', 'up', 'MotostokeRiverbank', 126, 3, TURF)
grid('MotostokeRiverbank', 'up', 'BridgeField', 122, 26, TURF)
grid('BridgeField', 'up', 'StonyWilderness', 114, 46, TURF)
grid('StonyWilderness', 'up', 'GiantsCap', 109, 14, TURF)
grid('StonyWilderness', 'up', 'DustyBowl', 134, 28, TURF)
grid('StonyWilderness', 'up', 'GiantsMirror', 167, 18, TURF)
grid('DustyBowl', 'left', 'GiantsCap', -12, 18, TURF)
grid('DustyBowl', 'right', 'GiantsMirror', -14, 26, TURF)
grid('HammerlockeHills', 'down', 'GiantsCap', 92, 22, TURF)
grid('HammerlockeHills', 'down', 'DustyBowl', 136, 22, TURF)
grid('HammerlockeHills', 'down', 'GiantsMirror', 175, 18, TURF)
grid('LakeOfOutrage', 'right', 'HammerlockeHills', -52, 18, SEA)
grid('LakeOfOutrage', 'right', 'GiantsCap', -10, 26, SEA)
take('hills', 'HammerlockeHills')
own('BridgeField', 'BRIDGE FIELD', 'Nursery', 'building', 15, 11, drawn('Playroom'), 'a second nursery, in the shade of the great bridge')

neck('kabu', 'NorthLakeMiloch', 'MotostokeRiverbank', 'a barred timber gate at the S end of the wooden bridge, two of the League\'s staff before it; under the bridge a weir no bicycle climbs', 'bridge')
for a, b in (('EastLakeAxewell', 'AxewsEye'), ('EastLakeAxewell_SouthShore', 'AxewsEye'), ('LakeOfOutrage', 'HammerlockeHills'), ('LakeOfOutrage', 'GiantsCap')):
    shut(a, b, 'circhester', BIKE)
river('NorthLakeMiloch', 'MotostokeRiverbank', 130, 6, 'the weir beside and under the wooden bridge, from bank to bank: no bicycle climbs it, now or later')
LAKESIDE = 'the steep green bank of the round lake: a slope and rock two tiles deep on either side, one looks over it at water and island and cannot climb down'
seam('RollingFields', 'AxewsEye', LAKESIDE)
seam('WestLakeAxewell', 'AxewsEye', LAKESIDE + '; the two lakes do not touch')
seam('EastLakeAxewell_SouthShore', 'NorthLakeMiloch', 'a low cliff with trees on it, the same rock on both sides; the way round is over the N end of EAST LAKE AXEWELL or by SOUTH LAKE MILOCH')

# ================================================================ 2 THE ISLE OF ARMOR

I_, S_, K_ = drawn('Isle'), drawn('Seas'), drawn('Grotto')
out('ArmorStation', 'ARMOR STATION', 'building', 24, 15, drawn('Halts'), 'a round white hall by the beach, a rack of island clothes, and a rival in the only door')
out('FieldsOfHonor', 'FIELDS OF HONOR', 'wild place', 78, 44, drawn('Dojoyard'), 'green lawns up to a yellow tiled roof with red lanterns, and a rope across the bridge behind it', (0, 0))
out('FieldsOfHonor_Beach', 'FIELDS OF HONOR', 'coast', 78, 40, I_, 'a white beach with SLOWPOKE asleep on it, low cliffs with flowers, a fin far out', (0, 44))
grid('FieldsOfHonor', 'down', 'FieldsOfHonor_Beach', 16, 40, TURF)
door('FieldsOfHonor_Beach', 'station-door', 'ArmorStation')
take('armor', 'ArmorStation')
neck('rival', 'ArmorStation', 'mat', 'KLARA or AVERY in the station\'s only door', width=2)

out('MasterDojo', 'MASTER DOJO', 'building', 32, 22, drawn('Dojo'), 'a blue court between yellow pillars, and a small old man who is much more than he says')
out('MasterDojo_Kitchen', 'MASTER DOJO', 'building', 14, 10, drawn('Dojorooms'), 'a pot of MAX SOUP as big as a bath')
out('MasterDojo_Bedroom', 'MASTER DOJO', 'building', 14, 10, drawn('Dojorooms'), 'twenty mats in two rows, one of them yours')
out('MasterDojo_BackCourt', 'MASTER DOJO', 'wild place', 34, 20, drawn('Dojoyard'), 'a battle court under a cliff, with a bench for the whole dojo')
door('FieldsOfHonor', 'dojo-door', 'MasterDojo')
door('MasterDojo', 'kitchen-door', 'MasterDojo_Kitchen')
door('MasterDojo', 'bedroom-door', 'MasterDojo_Bedroom')
door('MasterDojo', 'back-doors', 'MasterDojo_BackCourt', 'hall-doors')
neck('trial2', 'MasterDojo', 'back-doors', 'the two back doors of the hall, barred', width=2)

out('SoothingWetlands', 'SOOTHING WETLANDS', 'wild place', 64, 60, drawn('Marsh'), 'a hundred shallow pools in yellow grass with orange flowers, a DREDNAW like a boulder in one', (0, -60))
grid('FieldsOfHonor', 'up', 'SoothingWetlands', 30, 3, PLANKS)
neck('mustard', 'FieldsOfHonor', 'SoothingWetlands', TRI + ' across the N bridge')
river('FieldsOfHonor', 'SoothingWetlands', 8, 5, TRI + ' and floats from bank to bank over the river, W of the bridge', 'mustard')
seam('FieldsOfHonor', 'SoothingWetlands', 'the river itself, lying along the border under the bridge: reeds and shallow pools on the N bank, a low bank of the lawns on the S one, so that one sees over')
out('ForestOfFocus', 'FOREST OF FOCUS', 'wild place', 64, 48, drawn('Focuswood'), 'rain on giant leaves, small bridges, and a cry from somewhere above', (0, -108))
grid('SoothingWetlands', 'up', 'ForestOfFocus', 38, 3)
neck('trial1', 'SoothingWetlands', 'ForestOfFocus', TRI + ' between the first two trees of the FOREST')
widens('trial1', 'SoothingWetlands', 'ForestOfFocus', 32, 16, 'the rope is taken in, and yellow grass runs in between the first giant trees')
seam('SoothingWetlands', 'ForestOfFocus', 'pools with reeds before single giant trees, never a closed wall: the FOREST begins in the wet')
out('TrainingLowlands', 'TRAINING LOWLANDS', 'wild place', 76, 48, I_, 'herds of TAUROS and MILTANK going round a sunny meadow', (0, -156))
grid('ForestOfFocus', 'up', 'TrainingLowlands', 24, 8, PLANKS)
seam('ForestOfFocus', 'TrainingLowlands', 'the stream along the border, a wide bridge over it; ferns on one bank, red flowers on the other')
out('WarmUpTunnel', 'WARM-UP TUNNEL', 'cave', 30, 24, K_, 'warm brown rock with roots hanging in, and a fork where somebody is already waiting')
door('TrainingLowlands', 'tunnel-mouth', 'WarmUpTunnel', 'south-mouth')
out('PotbottomDesert', 'POTBOTTOM DESERT', 'wild place', 76, 34, drawn('Potbottom'), 'one great orange dune in a pot of cliffs, with a sandstorm for a lid')
door('WarmUpTunnel', 'north-mouth', 'PotbottomDesert', 'tunnel-mouth')
neck('trial2', 'WarmUpTunnel', 'north-mouth', 'fallen rock in the N mouth of the tunnel', 'desert', width=2)

out('ChallengeBeach', 'CHALLENGE BEACH', 'coast', 60, 70, drawn('Lagoon'), 'a plank bridge with lanterns over the shallows to a tall blue tower', (-60, -100))
grid('SoothingWetlands', 'left', 'ChallengeBeach', -46, 3)
grid('ForestOfFocus', 'left', 'ChallengeBeach', -84, 3)
neck('trial3', 'SoothingWetlands', 'ChallengeBeach', TRI + ' over the river path W')
neck('trial3', 'ForestOfFocus', 'ChallengeBeach', TRI + ' across the FOREST\'s W edge', 'forest')
river('SoothingWetlands', 'ChallengeBeach', -57, 5, 'the same rope on floats over the river, from bank to bank', 'trial3')
widens('trial3', 'SoothingWetlands', 'ChallengeBeach', -48, 13, 'the rope goes, and the river bank runs out broad on to the sand')
widens('trial3', 'ForestOfFocus', 'ChallengeBeach', -90, 14, 'the rope goes, and the last trees stand open on to the sand')
seam('SoothingWetlands', 'ChallengeBeach', 'the river N of the way, low rock with pools S of it, one or two tiles deep: from the bank one sees the blue tower')
seam('ForestOfFocus', 'ChallengeBeach', 'a row of single trees and low rock, sand already between their roots, one or two tiles deep')
out('ChallengeRoad', 'CHALLENGE ROAD', 'wild place', 48, 78, drawn('Cliffs'), 'a climb over dry yellow cliffs, through an arch, to the long stair of a red tower', (76, -186))
grid('TrainingLowlands', 'right', 'ChallengeRoad', -130, 3)
neck('trial3', 'TrainingLowlands', 'ChallengeRoad', TRI + ' at the foot of the way up', 'road')
widens('trial3', 'TrainingLowlands', 'ChallengeRoad', -138, 14, 'the rope goes, and the meadow climbs in one broad slope into yellow rock')
seam('TrainingLowlands', 'ChallengeRoad', 'a fence of the herds before a step of low yellow rock, one sees over it up to the arch')

for key, front, town in (('Waters', 'ChallengeBeach', 'TOWER OF WATERS'), ('Darkness', 'ChallengeRoad', 'TOWER OF DARKNESS')):
    n, tint = 'TowerOf' + key, 'blue' if key == 'Waters' else 'red'
    out(n, town, 'building', 15, 12, drawn('Dojotowers'), 'a %s ground floor with candles, where all but KUBFU must wait' % tint)
    door(front, 'tower-door', n)
    last = n
    for f in (2, 3, 4):
        room('%s_%dF' % (n, f), town, key.upper() + '_FLOOR')
        door(last, 'stairs-up', '%s_%dF' % (n, f), 'stairs-down')
        last = '%s_%dF' % (n, f)
    out(n + '_5F', town, 'building', 15, 12, drawn('Dojotowers'), 'MUSTARD under the lanterns, and the scroll of %s behind him' % key.lower())
    door(last, 'stairs-up', n + '_5F', 'stairs-down')
    shut(front, 'tower-door', 'trial3', ROPED)

out('CourageousCavern', 'COURAGEOUS CAVERN', 'cave', 40, 34, K_, 'a round brown room with a glowing den, where the river comes in out of the daylight', (0, 0))
out('CourageousCavern_PillarHall', 'COURAGEOUS CAVERN', 'cave', 44, 44, drawn('Pillarhall'), 'a hall so high the river is a whisper, held up by a single pillar', (-44, 0))
out('CourageousCavern_Bottom', 'COURAGEOUS CAVERN', 'cave', 32, 24, K_, 'three dens glowing red at the bottom of the slope', (-32, 44))
grid('CourageousCavern', 'left', 'CourageousCavern_PillarHall', 8, 10, SEA)
grid('CourageousCavern_PillarHall', 'down', 'CourageousCavern_Bottom', -20, 6, CAVE_FLOOR)
door('FieldsOfHonor', 'river-mouth', 'CourageousCavern', 'river-mouth')
door('SoothingWetlands', 'cavern-mouth', 'CourageousCavern', 'north-mouth')
door('ChallengeBeach', 'cavern-mouth', 'CourageousCavern_PillarHall', 'beach-mouth')
neck('trial3', 'FieldsOfHonor', 'river-mouth', TRI + ' over the river, from bank to bank', 'river', width=3)
neck('trial3', 'SoothingWetlands', 'cavern-mouth', TRI + ' before the cave', 'cavern', width=2)
shut('ChallengeBeach', 'cavern-mouth', 'trial3', ROPED)

out('LoopLagoon', 'LOOP LAGOON', 'coast', 46, 46, drawn('Lagoon'), 'a ring of cliffs round water so blue it glows, one island in the middle', (-60, -30))
door('CourageousCavern_PillarHall', 'lagoon-mouth', 'LoopLagoon', 'cavern-mouth')
shut('CourageousCavern_PillarHall', 'lagoon-mouth', 'trial3', ROPED)

out('BrawlersCave', 'BRAWLERS\' CAVE', 'cave', 44, 52, drawn('Pillarhall'), 'a path winding round a pillar as thick as a house, up to a hole full of sky')
door('SoothingWetlands', 'brawlers-mouth', 'BrawlersCave', 'west-mouth')
door('TrainingLowlands', 'brawlers-mouth', 'BrawlersCave', 'lowlands-mouth')
door('ChallengeRoad', 'brawlers-mouth', 'BrawlersCave', 'top-mouth')
neck('trial3', 'SoothingWetlands', 'brawlers-mouth', TRI + ' before BRAWLERS\' CAVE', 'brawlers', width=2)
neck('trial3', 'TrainingLowlands', 'brawlers-mouth', TRI + ' before the cave in the E wall', 'brawlers', width=2)
shut('ChallengeRoad', 'brawlers-mouth', 'trial3', ROPED)

out('HoneycalmSea', 'HONEYCALM SEA', 'coast', 76, 56, drawn('Honeycalm'), 'water as still as glass that smells of flowers, and humming from the N', (-76, -156))
out('HoneycalmIsland', 'HONEYCALM ISLAND', 'wild place', 48, 48, drawn('Honeycalm'), 'six small islands round a seventh, like a honeycomb, and a tree dripping with honey', (-60, -204))
out('InsularSea', 'INSULAR SEA', 'coast', 56, 56, drawn('Seastones'), 'one round island that is a single bed of flowers', (-132, -156))
out('SteppingStoneSea', 'STEPPING-STONE SEA', 'coast', 60, 72, drawn('Seastones'), 'a row of rocks and islets across the sea like stones across a brook', (-120, -100))
out('SteppingStoneSea_South', 'STEPPING-STONE SEA', 'coast', 60, 60, drawn('Seastones'), 'tall rocks nobody can climb, and a big tree on the last stone', (-120, -28))
out('WorkoutSea', 'WORKOUT SEA', 'coast', 114, 34, S_, 'bright open sea, fins in it, and a WAILORD as big as a house', (-36, 84))
out('WorkoutSea_West', 'WORKOUT SEA', 'coast', 60, 66, S_, 'a beach, a large green island, and an old lady who wants every twig you can find', (-96, 32))
grid('HoneycalmSea', 'down', 'ChallengeBeach', -34, 3, SEA)
grid('HoneycalmSea', 'right', 'TrainingLowlands', -138, 3, SEA)
grid('HoneycalmSea', 'up', 'HoneycalmIsland', -38, 3, SEA)
grid('HoneycalmSea', 'left', 'InsularSea', -146, 34, SEA)
grid('InsularSea', 'down', 'SteppingStoneSea', -116, 34, SEA)
grid('SteppingStoneSea', 'right', 'ChallengeBeach', -74, 3, SEA)
grid('SteppingStoneSea', 'down', 'SteppingStoneSea_South', -112, 44, SEA)
grid('SteppingStoneSea_South', 'right', 'LoopLagoon', -10, 3, SEA)
grid('SteppingStoneSea_South', 'down', 'WorkoutSea_West', -92, 28, SEA)
grid('WorkoutSea_West', 'right', 'WorkoutSea', 86, 11, SEA)
out('WorkoutSea_East', 'WORKOUT SEA', 'coast', 40, 104, S_, 'a long arm of sea up the E side of the island to one grassy isle with a big tree, the dojo\'s cliffs over it', (78, 14))
grid('WorkoutSea', 'right', 'WorkoutSea_East', 86, 30, SEA)
seam('FieldsOfHonor', 'WorkoutSea_East', 'the E cliff of the island, too high to land at')
seam('FieldsOfHonor_Beach', 'WorkoutSea_East', 'low cliffs with flowers over a reef that breaks the waves; the one gap is S')
seam('ChallengeBeach', 'LoopLagoon', 'the N side of the lagoon\'s ring of cliffs')
seam('LoopLagoon', 'SteppingStoneSea', 'the outer foot of the ring of cliffs, surf on it')
seam('HoneycalmSea', 'SteppingStoneSea', 'tall rocks in a row with foam between them')
seam('ForestOfFocus', 'HoneycalmSea', 'mangrove roots and rock along the shore, no landing')
grid('FieldsOfHonor_Beach', 'down', 'WorkoutSea', 40, 3, SEA)
neck('tower', 'ChallengeBeach', 'HoneycalmSea', PACK)
neck('tower', 'ChallengeBeach', 'SteppingStoneSea', PACK, 'west')
neck('tower', 'TrainingLowlands', 'HoneycalmSea', PACK, 'lowlands')
neck('tower', 'LoopLagoon', 'SteppingStoneSea_South', PACK, 'lagoon')
neck('tower', 'FieldsOfHonor_Beach', 'WorkoutSea', PACK, 'south')
for a, b in (('InsularSea', 'HoneycalmSea'), ('SteppingStoneSea', 'InsularSea'), ('WorkoutSea_West', 'SteppingStoneSea_South')):
    shut(a, b, 'tower', BEYOND)
neck('petilil', 'HoneycalmSea', 'HoneycalmIsland', 'COMBEE in a swarm round the one landing of the island, cliffs elsewhere')

# ================================================================ 3 THE CROWN TUNDRA

T_, B_, L_ = drawn('Tundra'), drawn('Giantsbed'), drawn('Ballimere')
out('CrownTundraStation', 'CROWN TUNDRA STATION', 'building', 22, 14, drawn('Snowhalt'), 'a wooden halt with a stove, and a father and daughter shouting in its only door')
take('tundra', 'CrownTundraStation')
out('SlipperySlope', 'SLIPPERY SLOPE', 'wild place', 46, 40, T_, 'blue spruces, teal grass through the snow, and the whole valley below', (0, 0))
out('SlipperySlope_East', 'SLIPPERY SLOPE', 'wild place', 46, 40, T_, 'a steel door in a cave mouth, cables running into the snow', (46, 0))
grid('SlipperySlope', 'right', 'SlipperySlope_East', 8, 22, SNOW)
door('SlipperySlope', 'station-door', 'CrownTundraStation')
neck('peony', 'CrownTundraStation', 'mat', 'PEONY and PEONIA quarrel in the station\'s only door', width=2)

out('MaxLair', 'MAX LAIR', 'building', 30, 16, drawn('Lair'), 'desks, screens and crates in a cave, and pink light behind a gate')
door('SlipperySlope_East', 'lair-door', 'MaxLair')
out('MaxLair_Den', 'MAX LAIR', 'cave', 26, 20, drawn('Lairden'), 'the pink den itself: four stand round it and jump')
door('MaxLair', 'den-gate', 'MaxLair_Den', 'gate')
out('MaxLair_Wormholes', 'MAX LAIR', 'cave', 26, 20, drawn('Lairden'), 'a dark hall behind the last door where the air is torn open')
door('MaxLair', 'inner-door', 'MaxLair_Wormholes', 'lair-door')
neck('birds', 'MaxLair', 'inner-door', 'the lair\'s inner door, and a scientist who keeps it shut', width=2)

out('Freezington', 'FREEZINGTON', 'town', 54, 40, drawn('Freezington'), 'a stone king on a horse with nothing on his head, among carrot plots where little grows', (14, 40))
grid('SlipperySlope', 'down', 'Freezington', 34, 3, SNOW)
neck('lair', 'SlipperySlope', 'Freezington', 'PEONY\'s baggage sledge across the path, a snow cliff on both sides')
own('Freezington', 'FREEZINGTON', 'PeonysHouse', 'house', 16, 12, drawn('Homes'), 'a rented room with a stove that heals you, and a wooden thing somebody uses as a pillow')
own('Freezington', 'FREEZINGTON', 'MayorsHouse', 'house', 18, 12, drawn('Study'), 'old picture books in which a king wears a great white head')
shared('Freezington', 'FREEZINGTON', 'WestHouse', 'TIMBER_HOUSE')
shared('Freezington', 'FREEZINGTON', 'SouthHouse', 'TIMBER_HOUSE')
shared('Freezington', 'FREEZINGTON', 'EastHouse', 'TIMBER_HOUSE', 'the old woman by the stove, and later a small friend of hers to give away')

out('FrostpointField', 'FROSTPOINT FIELD', 'wild place', 70, 40, T_, 'deep snow with frozen puddles that ring when you step on them', (10, 80))
out('FrostpointField_EastWay', 'FROSTPOINT FIELD', 'wild place', 30, 36, T_, 'a hollow under red-brown cliffs, the village\'s back way out', (68, 44))
grid('Freezington', 'down', 'FrostpointField', 36, 3, SNOW)
grid('Freezington', 'right', 'FrostpointField_EastWay', 60, 3, SNOW)
grid('FrostpointField', 'up', 'FrostpointField_EastWay', 69, 9, SNOW)
neck('calyrex', 'Freezington', 'FrostpointField', 'the mayor\'s barrier over the S way')
neck('calyrex', 'Freezington', 'FrostpointField_EastWay', 'the mayor\'s barrier over the E way', 'east')
seam('Freezington', 'SlipperySlope_East', 'the snow cliff behind the mayor\'s house, spruces along its edge')

out('GiantsBed', 'GIANT\'S BED', 'wild place', 74, 56, B_, 'four rocks round one dark pit, on a meadow where giants could lie down', (10, 120))
out('GiantsBed_East', 'GIANT\'S BED', 'wild place', 56, 64, drawn('Giantseast'), 'marked boulders heaped in a gap, and a brick temple with dots for a face', (84, 112))
out('GiantsBed_South', 'GIANT\'S BED', 'wild place', 80, 40, drawn('Giantsfoot'), 'a river going S under slabs as big as barns', (30, 176))
out('GiantsBed_GreatDen', 'GIANT\'S BED', 'cave', 24, 20, drawn('Giantpit'), 'the bottom of the pit, and a sleeper as white as the wall')
out('OldCemetery', 'OLD CEMETERY', 'wild place', 40, 36, drawn('Oldcemetery'), 'leaning stones in the mist, one with fresh flowers', (110, 176))
grid('FrostpointField', 'down', 'GiantsBed', 20, 30, 'snow, untrodden')
grid('GiantsBed', 'right', 'GiantsBed_East', 126, 44, 'meadow')
grid('GiantsBed', 'down', 'GiantsBed_South', 36, 42, 'meadow')
grid('GiantsBed_East', 'down', 'GiantsBed_South', 88, 18, 'meadow')
grid('GiantsBed_East', 'down', 'OldCemetery', 116, 8)
seam('GiantsBed_South', 'OldCemetery', 'the graveyard\'s broken wall, knee high in places: from the meadow one sees the leaning stones behind it, one or two tiles deep')
door('GiantsBed', 'great-den', 'GiantsBed_GreatDen', 'way-up')
neck('split', 'GiantsBed', 'great-den', 'the den in the ring of rocks, dark and closed', width=2)

for n, place, step, front, memo in (('RockPeakRuins', 'ROCK PEAK RUINS', 'king', 'GiantsBed_East', 'an orange giant of rock behind a floor of round plates'),
                                    ('IronRuins', 'IRON RUINS', 'rock', 'GiantsBed', 'a grey giant of steel, and a door that wants to hear you whistle')):
    out(n, place, 'building', 18, 14, drawn('Titans'), memo)
    door(front, kebab(n) + '-door', n)
    neck(step, front, kebab(n) + '-door', 'the blank door of the ' + place + ', no riddle on it', width=1)

out('SnowslideSlope', 'SNOWSLIDE SLOPE', 'wild place', 54, 78, drawn('Snowslide'), 'white birches in a blizzard, brick ruins, and a path winding up over a temple', (98, 34))
seam('FrostpointField_EastWay', 'SnowslideSlope', 'the red-brown cliff of the hollow, too high to climb')
grid('GiantsBed_East', 'up', 'SnowslideSlope', 102, 30, 'snow')
out('IcebergRuins', 'ICEBERG RUINS', 'building', 18, 14, drawn('Titans'), 'a green giant of ice, and breath that hangs in the air')
door('SnowslideSlope', 'iceberg-ruins-door', 'IcebergRuins')
neck('iron', 'SnowslideSlope', 'iceberg-ruins-door', 'the blank door of the ICEBERG RUINS, no riddle on it', width=1)

out('GiantsFoot', 'GIANT\'S FOOT', 'wild place', 52, 38, drawn('Giantsfoot'), 'a quiet meadow between two ruins, with a farm plot nobody has dug for years', (140, 112))
out('GiantsFoot_River', 'GIANT\'S FOOT', 'wild place', 52, 26, drawn('Giantsfoot'), 'the river from the caves, broad and slow between fences', (140, 150))
seam('GiantsFoot', 'SnowslideSlope', 'the foot of the snow slope: grey rock with birches on top')
seam('GiantsFoot_River', 'OldCemetery', 'the graveyard\'s E wall on a bank over the river')
grid('GiantsBed_East', 'right', 'GiantsFoot', 128, 3)
grid('GiantsBed_East', 'right', 'GiantsFoot_River', 158, 3, SEA)
grid('GiantsFoot', 'down', 'GiantsFoot_River', 146, 40, 'meadow')
neck('iceberg', 'GiantsBed_East', 'GiantsFoot', 'boulders marked with the titans\' dots fill the gap')
neck('iceberg', 'GiantsBed_East', 'GiantsFoot_River', 'the same boulders stand in the river', 'river')

out('BallimereLake', 'BALLIMERE LAKE', 'wild place', 42, 66, L_, 'a clear green lake after all the snow, islets in it, and warm wind', (16, 216))
out('BallimereLake_East', 'BALLIMERE LAKE', 'wild place', 48, 66, L_, 'bright grass, broken walls, and one gravestone all alone', (92, 216))
out('BallimereLake_North', 'BALLIMERE LAKE', 'wild place', 34, 18, L_, 'open water with the slabs of the valley\'s end above it and the red tree across it', (58, 216))
out('BallimereLake_South', 'BALLIMERE LAKE', 'wild place', 34, 18, L_, 'still water under broken walls, red leaves drifting on it', (58, 264))
out('DynaTreeHill', 'DYNA TREE HILL', 'wild place', 34, 30, drawn('Redtree'), 'one giant tree with glowing red leaves on a hill in the middle of the lake, its roots down to the water', (58, 234))
grid('GiantsBed_South', 'down', 'BallimereLake', 48, 3, SEA)
grid('GiantsBed_South', 'down', 'BallimereLake_East', 95, 3)
grid('BallimereLake', 'right', 'BallimereLake_North', 218, 14, SEA)
grid('BallimereLake', 'right', 'DynaTreeHill', 236, 26, SEA)
grid('BallimereLake', 'right', 'BallimereLake_South', 266, 14, SEA)
grid('BallimereLake_North', 'right', 'BallimereLake_East', 218, 14, SEA)
grid('BallimereLake_North', 'down', 'DynaTreeHill', 60, 30, SEA)
grid('BallimereLake_South', 'right', 'BallimereLake_East', 266, 14, SEA)
grid('BallimereLake_South', 'up', 'DynaTreeHill', 60, 30, SEA)
grid('DynaTreeHill', 'right', 'BallimereLake_East', 236, 26, 'water, and in the middle of it (tiles 13 to 17 of the hill, 31 to 35 of the E shore) a neck of land five tiles wide, a brown lane between grass')
seam('GiantsBed_South', 'BallimereLake_North', 'a white cliff over the lake, the slabs of the valley\'s end leaning on it')
neck('gigas', 'GiantsBed_South', 'BallimereLake_East', 'great slabs tipped over the path')
neck('gigas', 'GiantsBed_South', 'BallimereLake', 'the same slabs over the river', 'river')
out('LakesideCave', 'LAKESIDE CAVE', 'cave', 30, 22, K_, 'a brown cave with a pool that takes in light from two mouths')
door('BallimereLake_East', 'cave-west-mouth', 'LakesideCave', 'west-mouth')
door('BallimereLake_East', 'cave-east-mouth', 'LakesideCave', 'east-mouth')

# ---- the peak
out('TunnelToTheTop', 'TUNNEL TO THE TOP', 'cave', 44, 50, drawn('Icecave'), 'ledges along a wall of blue ice, steam rising from far below')
out('TunnelToTheTop_HotSprings', 'TUNNEL TO THE TOP', 'cave', 34, 26, drawn('Icespring'), 'hot springs at the bottom of the pit, and the path you came by a thread above')
door('SnowslideSlope', 'tunnel-mouth', 'TunnelToTheTop', 'south-mouth')
door('SnowslideSlope', 'alcove-mouth', 'TunnelToTheTop', 'alcove-mouth')
apart('SnowslideSlope', 'alcove-mouth', 'TunnelToTheTop', 'the alcove touches the rest of the slope nowhere: only the side mouth of the tunnel leads there')
door('TunnelToTheTop', 'way-down', 'TunnelToTheTop_HotSprings', 'way-up')
door('TunnelToTheTop', 'ledge-down', 'TunnelToTheTop_HotSprings', 'ledge-up')
neck('horse', 'SnowslideSlope', 'tunnel-mouth', 'a wall of old ice in the mouth of the TUNNEL', width=2)
neck('horse', 'SnowslideSlope', 'alcove-mouth', 'the side mouth, frozen shut the same way', 'alcove', width=1)
out('PathToThePeak', 'PATH TO THE PEAK', 'wild place', 32, 56, drawn('Crownpeak'), 'old stone stairs with sky on both sides', (0, 26))
door('TunnelToTheTop', 'north-mouth', 'PathToThePeak', 'tunnel-mouth')
out('CrownShrine', 'CROWN SHRINE', 'wild place', 36, 26, drawn('Crownpeak'), 'the top of the world: pale walls without a roof, and a white crown of leaves above them', (-2, 0))
grid('PathToThePeak', 'up', 'CrownShrine', 12, 6, STONE)
out('CrownShrine_Temple', 'CROWN SHRINE', 'wild place', 30, 26, drawn('Crowntree'), 'a giant white tree growing out of a temple floor, a small altar at its foot')
door('CrownShrine', 'temple-door', 'CrownShrine_Temple')

# ---- the sea in the E
out('RoaringSeaCaves', 'ROARING-SEA CAVES', 'cave', 42, 56, drawn('Grottored'), 'a reddish cave with a river down the middle, louder at every step')
out('RoaringSeaCaves_North', 'ROARING-SEA CAVES', 'cave', 32, 22, drawn('Grottored'), 'a dry chamber above the waves, where a lady ties wreaths')
door('GiantsFoot', 'caves-mouth', 'RoaringSeaCaves', 'south-mouth')
out('FrigidSea', 'FRIGID SEA', 'coast', 60, 56, drawn('Frigid'), 'a pebble beach, then grey-blue water full of floes to the edge of sight', (0, 0))
out('FrigidSea_East', 'FRIGID SEA', 'coast', 60, 56, drawn('Frigid'), 'spires of rock like a drowned town, and one island in the middle of it', (60, 0))
grid('FrigidSea', 'right', 'FrigidSea_East', 6, 44, SEA)
door('RoaringSeaCaves', 'east-mouth', 'FrigidSea', 'caves-mouth')
door('RoaringSeaCaves_North', 'sea-mouth', 'FrigidSea', 'north-caves-mouth')
out('ThreePointPass', 'THREE-POINT PASS', 'wild place', 46, 34, drawn('Frigid'), 'three arches of rock one behind the other on a cape in the snow', (8, 56))
grid('FrigidSea', 'down', 'ThreePointPass', 18, 24, SEA)
door('ThreePointPass', 'ledge-mouth', 'RoaringSeaCaves', 'ledge-mouth')
oneway('ThreePointPass', 'ledge-mouth', 'RoaringSeaCaves', 'a ledge high in the cave wall: one jumps down to the river path and cannot climb back')
out('SplitDecisionRuins', 'SPLIT-DECISION RUINS', 'building', 28, 16, drawn('Titans'), 'one floor of plates and two faces: yellow on the left, magenta on the right, and only one may wake')
door('ThreePointPass', 'split-decision-ruins-door', 'SplitDecisionRuins')

# ---------------------------------------------------------------- places

LIST = {
    'Wild Area': ['ROLLING FIELDS', 'DAPPLED GROVE', 'WATCHTOWER RUINS', 'WEST LAKE AXEWELL', 'EAST LAKE AXEWELL', 'AXEW\'S EYE', 'SOUTH LAKE MILOCH', 'GIANT\'S SEAT', 'NORTH LAKE MILOCH', 'MOTOSTOKE RIVERBANK',
                  'BRIDGE FIELD', 'STONY WILDERNESS', 'DUSTY BOWL', 'GIANT\'S MIRROR', 'GIANT\'S CAP', 'HAMMERLOCKE HILLS', 'LAKE OF OUTRAGE'],
    'Isle of Armor': ['FIELDS OF HONOR', 'SOOTHING WETLANDS', 'FOREST OF FOCUS', 'CHALLENGE BEACH', 'COURAGEOUS CAVERN', 'LOOP LAGOON', 'BRAWLERS\' CAVE', 'CHALLENGE ROAD', 'TRAINING LOWLANDS', 'WARM-UP TUNNEL',
                      'POTBOTTOM DESERT', 'WORKOUT SEA', 'STEPPING-STONE SEA', 'INSULAR SEA', 'HONEYCALM SEA', 'HONEYCALM ISLAND', 'ARMOR STATION', 'MASTER DOJO', 'TOWER OF WATERS', 'TOWER OF DARKNESS'],
    'Crown Tundra': ['SLIPPERY SLOPE', 'FROSTPOINT FIELD', 'GIANT\'S BED', 'OLD CEMETERY', 'SNOWSLIDE SLOPE', 'TUNNEL TO THE TOP', 'PATH TO THE PEAK', 'CROWN SHRINE', 'GIANT\'S FOOT', 'ROARING-SEA CAVES', 'FRIGID SEA',
                     'THREE-POINT PASS', 'BALLIMERE LAKE', 'LAKESIDE CAVE', 'DYNA TREE HILL', 'CROWN TUNDRA STATION', 'FREEZINGTON', 'MAX LAIR'],
    'Temples of the Tundra': ['ROCK PEAK RUINS', 'ICEBERG RUINS', 'IRON RUINS', 'SPLIT-DECISION RUINS'],
}
HEADINGS = ('# Part 2', '# Part 3', '# Part 4')
ALIAS = {
    'ARMOR STATION and FIELDS OF HONOR': ['FIELDS OF HONOR', 'ARMOR STATION'],
    'CHALLENGE BEACH and the TOWER OF WATERS': ['CHALLENGE BEACH', 'TOWER OF WATERS'],
    'CHALLENGE ROAD and the TOWER OF DARKNESS': ['CHALLENGE ROAD', 'TOWER OF DARKNESS'],
    'The four temples': ['ROCK PEAK RUINS', 'IRON RUINS', 'ICEBERG RUINS', 'SPLIT-DECISION RUINS'],
}
LEFT_OUT = {}
WITHIN = {
    'the dens of all zones': 'spots in the ground, no insides but those of the MAX LAIR; and the great den of GIANT\'S BED, a small pit, because the giant in it must lie behind something that can be shut',
    'the vegetable patch, the CRAM-O-MATIC and HYDE\'s corner of the MASTER DOJO': 'the patch on FIELDS OF HONOR, the rest in the hall',
    'the outside of MAX LAIR, of CROWN TUNDRA STATION and of ARMOR STATION': 'on SLIPPERY SLOPE and on the beach of FIELDS OF HONOR',
    'the paths of a Dynamax Adventure': 'a drawn map that branches, no ground: the way in is GalarMaxLair_Den',
    'the way from TRAINING LOWLANDS into BRAWLERS\' CAVE': 'a mouth of its own in the E wall of GalarTrainingLowlands [ours]. The notes differ: their tables lead E to CHALLENGE ROAD and by it to the cave, their lists have a berry tree of the LOWLANDS by the cave and things along a cliff up to it, and the roads of the chokes have it as a road',
    'the ledge of ROARING-SEA CAVES': 'a part of GalarRoaringSeaCaves that only the one-way door from THREE-POINT PASS reaches',
    'the alcove of SNOWSLIDE SLOPE': 'a part of GalarSnowslideSlope that only the TUNNEL\'s side mouth reaches',
    'the bridge of ROUTE 5 and the railway viaduct': 'they pass over BRIDGE FIELD and MOTOSTOKE RIVERBANK; no way up',
}
PLACE_OF = {}
EXACT = {'MasterDojo_BackCourt': 'MASTER DOJO, the back court', 'GiantsBed_GreatDen': 'GIANT\'S BED, the great den', 'MaxLair_Wormholes': 'MAX LAIR, the wormholes'}
STATES = {}
OVER = {}
LATE = {}
GOALS = {
    'rival': ['ArmorStation'], 'mustard': ['MasterDojo'], 'trial1': ['SoothingWetlands'], 'trial2': ['WarmUpTunnel'], 'trial3': ['MasterDojo_BackCourt'], 'tower': ['TowerOfWaters_5F', 'TowerOfDarkness_5F'],
    'petilil': ['ForestOfFocus'], 'vespiquen': ['HoneycalmIsland'], 'mustard2': ['MasterDojo_BackCourt'], 'peony': ['CrownTundraStation'], 'lair': ['MaxLair_Den'], 'calyrex': ['Freezington'], 'horse': ['Freezington'],
    'king': ['CrownShrine_Temple'], 'rock': ['RockPeakRuins'], 'iron': ['IronRuins'], 'iceberg': ['IcebergRuins'], 'split': ['SplitDecisionRuins'], 'gigas': ['GiantsBed_GreatDen'], 'birds': ['DynaTreeHill'],
    'necrozma': ['MaxLair_Wormholes'],
}
# In the order the story opens them. The S half of the Wild Area comes after ROUTE 2, its N half after the third badge
BATCHES = [
    ('wild-01', ['ROLLING FIELDS', 'DAPPLED GROVE', 'WEST LAKE AXEWELL', 'WATCHTOWER RUINS']),
    ('wild-02', ['EAST LAKE AXEWELL', 'AXEW\'S EYE', 'SOUTH LAKE MILOCH', 'GIANT\'S SEAT', 'NORTH LAKE MILOCH']),
    ('wild-03', ['MOTOSTOKE RIVERBANK', 'BRIDGE FIELD', 'STONY WILDERNESS']),
    ('wild-04', ['DUSTY BOWL', 'GIANT\'S MIRROR', 'GIANT\'S CAP']),
    ('wild-05', ['HAMMERLOCKE HILLS', 'LAKE OF OUTRAGE']),
    ('isle-01', ['ARMOR STATION', 'FIELDS OF HONOR', 'MASTER DOJO', 'SOOTHING WETLANDS']),
    ('isle-02', ['FOREST OF FOCUS', 'TRAINING LOWLANDS', 'WARM-UP TUNNEL', 'POTBOTTOM DESERT']),
    ('isle-03', ['CHALLENGE BEACH', 'TOWER OF WATERS', 'COURAGEOUS CAVERN', 'LOOP LAGOON']),
    ('isle-04', ['BRAWLERS\' CAVE', 'CHALLENGE ROAD', 'TOWER OF DARKNESS']),
    ('isle-05', ['WORKOUT SEA']),
    ('isle-06', ['STEPPING-STONE SEA']),
    ('isle-07', ['INSULAR SEA', 'HONEYCALM SEA', 'HONEYCALM ISLAND']),
    ('tundra-01', ['CROWN TUNDRA STATION', 'SLIPPERY SLOPE', 'MAX LAIR', 'FREEZINGTON', 'FROSTPOINT FIELD']),
    ('tundra-02', ['GIANT\'S BED', 'OLD CEMETERY', 'ROCK PEAK RUINS', 'IRON RUINS']),
    ('tundra-03', ['SNOWSLIDE SLOPE', 'TUNNEL TO THE TOP', 'PATH TO THE PEAK', 'CROWN SHRINE', 'ICEBERG RUINS']),
    ('tundra-04', ['GIANT\'S FOOT', 'ROARING-SEA CAVES']),
    ('tundra-05', ['FRIGID SEA', 'THREE-POINT PASS', 'SPLIT-DECISION RUINS']),
    ('tundra-06', ['BALLIMERE LAKE', 'LAKESIDE CAVE', 'DYNA TREE HILL']),
]
