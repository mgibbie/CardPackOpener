# gen_badge_art.py — real per-badge art for the Trainer Card badge case.
#
# Sources (the vendored sibling decomps, same checkout the map/story pipeline uses):
#   pokefirered/graphics/trainer_card/badges.png   128x16, 8 Kanto badges (16x16 each)
#   pokeemerald/graphics/trainer_card/badges.png   128x16, 8 Hoenn badges
#   pokecrystal/gfx/trainer_card/badges.png        16x176, rows 0-7 = the 8 Johto
#                                                  badge faces (rows 8+ are the shared
#                                                  spin-animation frames — unused here)
#
# IMPORTANT provenance fact: all three games store the card badges as a GRAYSCALE
# RAMP and colorize at runtime with ONE palette shared by every badge
# (FR/Em: DrawStarsAndBadgesOnCard uses palNum=3 for all 8; Crystal: every badge's
# OAM entry uses palette 0 + PREDEFPAL_CGB_BADGE). So "authentic colors" for the
# card are monochrome silver. We keep the authentic PIXELS (shape + shading ramp)
# and apply a PER-BADGE palette through the games' own White/Col1/../Black ramp
# mechanism, so each badge reads with its iconic color on the dark web card.
# The per-badge base colors below are hand-authored from the badges' official
# depictions; retune the table and re-run to restyle.
#
# UNOVA's eight are OUR OWN drawings (DRAWN below): its source keeps gym badges as Crystal does, and none of its
# pixels are used. Rows of letters, coloured by the same ramp mechanism as the rest. So are KALOS's eight and
# ALOLA's four stamps.
#
# Output: overworld/fx/badges/<region>_<id>.png  (52 files, 16x16 RGBA, git-tracked —
# fx/ is the tracked-sprite home, NOT the offloaded overworld/data/).
# Also writes a 4x contact sheet for eyeballing to tools/data/badge_art_contact.png.
#
# Run from the repo root:  python tools/gen_badge_art.py

import os
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
REF = os.path.join(os.path.dirname(ROOT), 'Magepunk66', 'Reference')
OUT = os.path.join(ROOT, 'overworld', 'fx', 'badges')

# per-badge base colors (hand-authored; see header)
COLORS = {
    # Kanto (FireRed sheet order)
    'kanto_boulder': '9aa2ae', 'kanto_cascade': '4aa0e8', 'kanto_thunder': 'f0a838',
    'kanto_rainbow': '58bc6c', 'kanto_soul': 'ee82b0', 'kanto_marsh': 'e0c04c',
    'kanto_volcano': 'ea5c40', 'kanto_earth': '7cb84c',
    # Johto (Crystal sheet rows: zephyr,hive,plain,fog,mineral,storm,glacier,rising)
    'johto_zephyr': 'a9bcd4', 'johto_hive': 'e8685c', 'johto_plain': 'ecd452',
    'johto_fog': '9d78d0', 'johto_storm': 'eb9040', 'johto_mineral': 'b9c0c8',
    'johto_glacier': '7cccec', 'johto_rising': 'd85868',
    # Hoenn (Emerald sheet order)
    'hoenn_stone': 'b0a89c', 'hoenn_knuckle': 'd89478', 'hoenn_dynamo': 'ecc844',
    'hoenn_heat': 'e85838', 'hoenn_balance': '92aac4', 'hoenn_feather': '74b8dc',
    'hoenn_mind': 'e284c8', 'hoenn_rain': '4a7ee0',
    # Sinnoh (the Sinnoh source's sheet is drawn in full colour, 16 colours for all 8: its own palette is kept,
    # and these are only the names of the set)
    'sinnoh_coal': 'a8927c', 'sinnoh_forest': '5cb868', 'sinnoh_relic': 'a07cd4',
    'sinnoh_cobble': 'd89068', 'sinnoh_fen': '58a4e0', 'sinnoh_mine': 'b4bcc8',
    'sinnoh_icicle': '8cd4f0', 'sinnoh_beacon': 'f0c840',
}

KANTO_ORDER = ['boulder', 'cascade', 'thunder', 'rainbow', 'soul', 'marsh', 'volcano', 'earth']
HOENN_ORDER = ['stone', 'knuckle', 'dynamo', 'heat', 'balance', 'feather', 'mind', 'rain']
SINNOH_ORDER = ['coal', 'forest', 'relic', 'cobble', 'fen', 'mine', 'icicle', 'beacon']
UNOVA_ORDER = ['wave', 'spooky', 'insect', 'toxic', 'basic', 'garnish', 'jet', 'legend']
KALOS_ORDER = ['bug', 'cliff', 'rumble', 'plant', 'voltage', 'fairy', 'psychic', 'iceberg']
ALOLA_ORDER = ['melemelestamp', 'akalastamp', 'ulaulastamp', 'ponistamp']
CRYSTAL_ROWS = ['zephyr', 'hive', 'plain', 'fog', 'mineral', 'storm', 'glacier', 'rising']

OUTLINE = (16, 18, 26, 255)

# UNOVA: colour, second colour, 16 rows of 16. '.' clear, 'o' outline, 1-4 the ramp of the colour from light to dark,
# 5-8 the same steps of the second one
DRAWN = {
    # a wave curling over
    'unova_wave': ('3f8fe0', 'e8f4fc', '''
................
.....ooooooo....
...oo2221113oo..
..o22333332113o.
.o2333ooooo321o.
.o233o....oo32o.
o233o.......o3o.
o233o....oo.oo..
o2334o..o66o....
o23334oo6556o...
o233334466666ooo
o223333344444433
.o2233333333333o
.o4444444444444o
..ooooooooooooo.
................'''),
    # a ghost's flame with two eyes
    'unova_spooky': ('8a62c8', 'f8d848', '''
.......o........
......o2o.......
......o22o..o...
.o...o1222oo2o..
.2o..o1223o22o..
.o2oo12233o23o..
.o2212223333o...
.o122222333333o.
o1225522355333o.
o12255o2355o34o.
o1222oo233oo34o.
o2223333333344o.
.o22333333344o..
..o333oo3344o...
...ooo..oooo....
................'''),
    # a beetle's shell seen from above
    'unova_insect': ('7cb83c', 'd85838', '''
..o........o....
...o......o.....
....oooooo......
...o665667o.....
..o56766678o....
..oooooooooo....
.o1122oo2233o...
.o1222oo2333o...
oo1252oo2653oo..
.o1222oo2333o...
.o2223oo3334o...
oo2263oo3734oo..
.o2333oo3344o...
..o333oo344o....
...oo4oo4oo.....
.....oooo.......'''),
    # a drop with a bubble in it, between two smaller ones
    'unova_toxic': ('b04cb8', 'a8e048', '''
.......oo.......
......o12o......
......o12o......
.....o1123o.....
.....o1223o.....
....o112233o....
...o11222333o...
...o12222233o...
..o1225552334o..
..o1256662334o..
..o1256762334o..
..o2226672344o..
...o22233344o...
...oo333344oo...
.....oooooo.....
................'''),
    # a plain school crest: a shield with a bar
    'unova_basic': ('b8c0cc', '4878c8', '''
................
..oooooooooooo..
..o1111111112o..
..o1555555563o..
..o1566666673o..
..o1666666773o..
..o1222222223o..
..o1222222333o..
..o1566666673o..
..o1266666734o..
...o12677734o...
...o11223334o...
....o122334o....
.....o1234o.....
......o33o......
.......oo.......'''),
    # a serving cloche with a leaf on it
    'unova_garnish': ('d8dce4', '58b848', '''
................
.....oo..oo.....
....o56oo56o....
....o667677o....
.....oo77oo.....
......o77o......
....ooo22ooo....
...o11122233o...
..o1112222333o..
.o111222233334o.
.o112222233334o.
.o122222333344o.
oooooooooooooooo
o11222222333344o
.oooooooooooooo.
................'''),
    # a wing swept back, with a jet of air
    'unova_jet': ('58b8e8', 'f0a038', '''
................
............ooo.
.........ooo12o.
.......oo11223o.
.....oo112233o..
...oo11222333o..
..o1112233oo....
.o12223333333oo.
.oooo1122333334o
..o5o112233ooo..
.o56oo12233o....
.o667oo1233o....
o6677o.o1233o...
o677o...oo23o...
.ooo......ooo...
................'''),
    # a horned dragon's face, a jewel in its jaws
    'unova_legend': ('d8a83c', '30b0a0', '''
...o........o...
...oo......oo...
...o1ooooooo2o..
..o1112222233o..
.o11oo2223oo33o.
.o1222222233334o
o122o333333o334o
o12oo5555ooo334o
o12o556677oo334o
o12o566677o.o34o
o12o667778o.o34o
o122o7788ooo334o
.o122oooo22334o.
.o122222333344o.
..oo33333444oo..
....oooooooo....'''),
    # a moth with its wings open
    'kalos_bug': ('e88838', '7c5c4c', '''
....o......o....
.....o....o.....
.ooo..o..o..ooo.
o1112oo55oo2223o
o12222o56o22233o
o12662o67o26623o
o22662o67o26633o
o22222o67o22333o
.oo222o67o2333o.
...oo2o67o3oo...
..o122o67o233o..
.o1262o67o2634o.
.o2222o78o3334o.
.o223oo78oo334o.
..ooo..oo..ooo..
................'''),
    # a rock wall in three steps, with a hold on each
    'kalos_cliff': ('a08468', 'f0b048', '''
................
.........ooooo..
........o11112o.
........o22223o.
........o26523o.
.....oooo26634o.
....o1111o2334o.
....o22222o334o.
....o26522334o..
.oooo26632234o..
o1111o2332334o..
o222222333344o..
o265223333444o..
o266322333444o..
oo34443444444oo.
.ooooooooooooo..'''),
    # a fist, and the shock of its blow
    'kalos_rumble': ('e06848', 'f8e060', '''
.5.....o......5.
..5...o6o....5..
...o.oo6oo..o...
....o11o12oo....
.oo1o11o12o1oo..
o11o12o22o122o..
o12o12o22o123oo.
o12o22o23o223o2o
o22o23o23o233o3o
o233oo3oo3oo33o.
o22333333333334o
.o2222233333344o
.o223333333344o.
..o3333333444o..
...oooooooooo...
................'''),
    # a sprout with two leaves in a mound of earth
    'kalos_plant': ('58b048', 'a87850', '''
................
.oooo......oooo.
o11112o..oo1112o
o122222oo122223o
o1232222o222333o
.o1223223o2323o.
.o2222323o3233o.
..o22233o33333o.
...ooo33o33ooo..
......oo33o.....
.......o33o.....
.....ooo34oo....
...oo5563466oo..
..o55666666677o.
.o5666666777778o
.oooooooooooooo.'''),
    # a round lamp with a bolt in it
    'kalos_voltage': ('f4c830', '6880a8', '''
.....oooooo.....
...oo555566oo...
..o55oooooo66o..
.o55ooo112oo66o.
.o5ooo112ooo67o.
o5oooo12ooooo67o
o5ooo112ooooo67o
o5oo11222223o67o
o6oo33322333o77o
o6ooooo233ooo77o
o6ooooo23oooo77o
.o6ooo233ooo77o.
.o66oo34ooo778o.
..o66oooooo78o..
...oo677778oo...
.....oooooo.....'''),
    # two pairs of small wings round a bright heart
    'kalos_fairy': ('f07cb0', 'f8f0a0', '''
................
.ooo........ooo.
o1112oo..oo2223o
o11222oooo22233o
o122222oo222233o
o222222oo222333o
.o2222o55o3333o.
..oooo5556oooo..
...ooo5566ooo...
..o122o66o233o..
.o12222oo22333o.
.o2222o..o2334o.
.o222o....o334o.
..o2o......o4o..
...o........o...
................'''),
    # an eye that looks at the stars
    'kalos_psychic': ('9060d0', 'f0c8f8', '''
.......oo.......
......o11o......
......o12o......
..o...o12o...o..
.o2oooo22oooo3o.
..o1112222233o..
..o122oooo233o..
.o12oo5556oo33o.
o122o55oo66o334o
.o12oo6oo6oo34o.
..o222oooo334o..
..o2223333344o..
.o3oooo33oooo4o.
..o...o34o...o..
......o44o......
.......oo.......'''),
    # an iceberg: the small part over the water, the great part under it
    'kalos_iceberg': ('b0e0f4', '4878c0', '''
.......oo.......
......o11o......
.....o1112o.....
....o11123oo....
...o1112233oo...
..o111222333oo..
.o11222223333o..
oooooooooooooooo
.o5566666667777o
.o5566666677778o
..o55666667778o.
...o5666677778o.
...o566667778o..
....o56677oo....
.....o667o......
......ooo.......'''),
    # ALOLA's four stamps: a stamp with a perforated edge, and on it what the island is known for
    # MELEMELE: a hibiscus flower
    'alola_melemelestamp': ('f4c430', 'e84a5f', '''
.oo.oo.oo.oo.oo.
o11111111111111o
o12222oooo22223o
.1222o5566o223..
o12ooo5566ooo23o
o1o556o56o5667oo
.1o5566oo5667o..
o1o6661111667o3o
o12ooo1111ooo23o
.12o56611667o3..
o1o5566oo6667o3o
o1o566oooo667o3o
.12ooo2222ooo3..
o12222222222223o
o23333333333333o
.oo.oo.oo.oo.oo.'''),
    # AKALA: the volcano, and its fire
    'alola_akalastamp': ('f0a0b8', 'c8442c', '''
.oo.oo.oo.oo.oo.
o11111111111111o
o12221122222223o
.1222111222223..
o12222211222223o
o12222oooo22223o
.1222o5555o223..
o122o665566o223o
o122o665667o223o
.12o67656677o3..
o1o6677566777o3o
o1o6777567778o3o
.o677775677788o.
oooooooooooooooo
o23333333333333o
.oo.oo.oo.oo.oo.'''),
    # ULA'ULA: the crescent moon over the mountain
    'alola_ulaulastamp': ('d84848', 'f8e8a0', '''
.oo.oo.oo.oo.oo.
o11111111111111o
o12222222222223o
.12222oooo2223..
o1222o5566o223o.
o122o566oo2223o.
.12o566o222o23..
o12o66o2222223o.
o12o66o2222o23o.
.12o666o22o7o3..
o122o666oo67o3o.
o1222o66777o23o.
.12222ooooo223..
o1222222222223o.
o23333333333333o
.oo.oo.oo.oo.oo.'''),
    # PONI: the great canyon's shell, a spiral
    'alola_ponistamp': ('9a68c8', 'f0d8b0', '''
.oo.oo.oo.oo.oo.
o11111111111111o
o12222222222223o
.1222oooooo223..
o122o555566o23o.
o12o55oooo66o3o.
.1o55o5566o6o3..
o1o5o56oo6o67oo.
o1o5o5o66o667oo.
.1o6o66oo667o3..
o1o66o66667o23o.
o12o66oooo7o23o.
.12o6666777o23..
o1222ooooooo23o.
o23333333333333o
.oo.oo.oo.oo.oo.'''),
    # GALAR's eight: one dark ring for all of them, for they fit together, and in each the sign of its type
    # GRASS
    'galar_grass': ('5cb848', 'c8f070', '''
.....oooooo.....
...oo111112oo...
..o1144444423o..
.o114444444553o.
.o144444555663o.
o11444555666722o
o14445556667743o
o14455566667743o
o24455666677443o
o24456666774443o
o22446677744433o
.o247744444443o.
.o274444444433o.
..o2244444433o..
...oo223333oo...
.....oooooo.....'''),
    # WATER
    'galar_water': ('4890e0', 'c0e8ff', '''
.....oooooo.....
...oo111112oo...
..o1144444423o..
.o114445544423o.
.o144445644443o.
o11444556644422o
o14444556644443o
o14445556664443o
o24455566667443o
o24455666677443o
o22456666677433o
.o244666777443o.
.o224477774433o.
..o2244444433o..
...oo223333oo...
.....oooooo.....'''),
    # FIRE
    'galar_fire': ('e05838', 'ffd860', '''
.....oooooo.....
...oo111112oo...
..o1144444423o..
.o114444544423o.
.o144445544443o.
o11454455644422o
o14455455664443o
o14456555666443o
o24455566667443o
o24556667667443o
o22566744677433o
.o246674477443o.
.o224677744433o.
..o2244444433o..
...oo223333oo...
.....oooooo.....'''),
    # FIGHTING
    'galar_fighting': ('d07840', 'f8d8b0', '''
.....oooooo.....
...oo111112oo...
..o1144444423o..
.o114444444423o.
.o145545545543o.
o11456456456422o
o14556656656743o
o14566666666743o
o24566666667743o
o24477776667743o
o22456666777733o
.o244666677743o.
.o224477777433o.
..o2244444433o..
...oo223333oo...
.....oooooo.....'''),
    # FAIRY
    'galar_fairy': ('e878b0', 'fff0a8', '''
.....oooooo.....
...oo111112oo...
..o1144444423o..
.o114445544423o.
.o144445644443o.
o11444556644422o
o14555556666743o
o14455566677443o
o24445666674443o
o24445666774443o
o22455677677433o
.o245674467743o.
.o225444444733o.
..o2244444433o..
...oo223333oo...
.....oooooo.....'''),
    # ROCK
    'galar_rock': ('a89068', 'f0dcb0', '''
.....oooooo.....
...oo111112oo...
..o1144444423o..
.o114444444423o.
.o144445554443o.
o11444555664422o
o14445556667443o
o14455566667743o
o24455666677743o
o24556666777743o
o22566677778833o
.o246777888843o.
.o224444444433o.
..o2244444433o..
...oo223333oo...
.....oooooo.....'''),
    # DARK
    'galar_dark': ('6858a0', 'e87898', '''
.....oooooo.....
...oo111112oo...
..o1144444423o..
.o154444444473o.
.o155444444673o.
o11556444467722o
o14556644667743o
o14455666677443o
o2445o6667o7443o
o24455o66o77443o
o22445666774433o
.o244456774443o.
.o224446744433o.
..o2244444433o..
...oo223333oo...
.....oooooo.....'''),
    # DRAGON
    'galar_dragon': ('3868b8', 'f0b040', '''
.....oooooo.....
...oo111112oo...
..o1144444423o..
.o154544446473o.
.o155454464673o.
o11455566667722o
o14445566677743o
o14445o66o77443o
o24445666677743o
o24444566677743o
o22444556674433o
.o244445674443o.
.o224444744433o.
..o2244444433o..
...oo223333oo...
.....oooooo.....'''),
    # HISUI's five stars: one shape, and in the middle a sign for each land
    'hisui_woodsstar': ('58a848', 'f8e070', '''
................
.......oo.......
.......oo.......
......o11o......
......o12o......
....oo1222oo....
oooo11222233oooo
.o111225533334o.
..o1225566334o..
...o22566734o...
....o236734o....
....o333344o....
....o33oo44o....
...o3oo..oo4o...
...oo......oo...
................'''),
    'hisui_ridgestar': ('c85038', 'f8d0a0', '''
................
.......oo.......
.......oo.......
......o11o......
......o12o......
....oo1222oo....
oooo11222233oooo
.o111225533334o.
..o1225663334o..
...o22667334o...
....o236774o....
....o333344o....
....o33oo44o....
...o3oo..oo4o...
...oo......oo...
................'''),
    'hisui_islesstar': ('3898c0', 'f88848', '''
................
.......oo.......
.......oo.......
......o11o......
......o12o......
....oo1222oo....
oooo11222233oooo
.o111225533334o.
..o1222563334o..
...o22566734o...
....o236734o....
....o333344o....
....o33oo44o....
...o3oo..oo4o...
...oo......oo...
................'''),
    'hisui_hollowstar': ('8878a8', 'f0e060', '''
................
.......oo.......
.......oo.......
......o11o......
......o12o......
....oo1222oo....
oooo11222233oooo
.o111255553334o.
..o1222563334o..
...o22556634o...
....o233734o....
....o333344o....
....o33oo44o....
...o3oo..oo4o...
...oo......oo...
................'''),
    'hisui_tundrastar': ('98c0e0', 'ffffff', '''
................
.......oo.......
.......oo.......
......o11o......
......o12o......
....oo1222oo....
oooo11222233oooo
.o111252253334o.
..o1222563334o..
...o22267334o...
....o273374o....
....o333344o....
....o33oo44o....
...o3oo..oo4o...
...oo......oo...
................'''),
    # PALDEA's eight: one cut stone with six corners for all of them, and in each the sign of whoever gives it
    # KATY: a wing case, seen from above
    'paldea_bug': ('98a820', 'f0f0a8', '''
.......oo.......
.....oo11oo.....
...oo111122oo...
.oo1114114222oo.
o11114744742223o
o11114477442223o
o11145577664233o
o11455577666433o
o11455877866433o
o11455577666433o
o11245877864334o
o12224577643344o
.oo2224444344oo.
...oo333344oo...
.....oo34oo.....
.......oo.......'''),
    # BRASSIUS: the face of a SUNFLORA
    'paldea_grass': ('48a848', 'f8d860', '''
.......oo.......
.....oo11oo.....
...oo111122oo...
.oo1114114222oo.
o11114544542223o
o11145566554223o
o11145677654233o
o11455788766433o
o11145788764333o
o11145667764333o
o11224566543334o
o12224644643344o
.oo2224334344oo.
...oo333344oo...
.....oo34oo.....
.......oo.......'''),
    # IONO: a bolt out of a screen
    'paldea_electric': ('d8a818', 'f8f8e0', '''
.......oo.......
.....oo11oo.....
...oo111122oo...
.oo1111144422oo.
o11111145564223o
o11111455642223o
o11114556442233o
o11145555664233o
o11114556674333o
o11122466743333o
o11224667433334o
o12224674333344o
.oo2224433344oo.
...oo333344oo...
.....oo34oo.....
.......oo.......'''),
    # KOFU: a wave over the rim of a bowl
    'paldea_water': ('3878d0', 'c8f0f8', '''
.......oo.......
.....oo11oo.....
...oo111122oo...
.oo1111444222oo.
o11111455542223o
o11114556654223o
o11145564465433o
o11145642244233o
o11145664464333o
o11455666666433o
o11246666774334o
o12224677743344o
.oo2224444344oo.
...oo333344oo...
.....oo34oo.....
.......oo.......'''),
    # LARRY: two balls of rice on a plate
    'paldea_normal': ('988878', 'f8f0e0', '''
.......oo.......
.....oo11oo.....
...oo111122oo...
.oo1111442222oo.
o11111455422223o
o11114555542223o
o11145555664233o
o11145588664233o
o11455588664333o
o11455588666433o
o11244444444334o
o12467777776444o
.oo2444444444oo.
...oo333344oo...
.....oo34oo.....
.......oo.......'''),
    # TULIP: a tulip
    'paldea_psychic': ('d85890', 'f8d0f0', '''
.......oo.......
.....oo11oo.....
...oo111122oo...
.oo1411442242oo.
o11454455446423o
o11455455466423o
o11455555666433o
o11455555666433o
o11145556664333o
o11124566643333o
o11222467433334o
o12222467433344o
.oo2223443344oo.
...oo333344oo...
.....oo34oo.....
.......oo.......'''),
    # RYME: a microphone with two eyes
    'paldea_ghost': ('6858a8', 'd8d0f8', '''
.......oo.......
.....oo11oo.....
...oo111122oo...
.oo1114444222oo.
o11114555542223o
o11145555664223o
o11145858664233o
o11145556664233o
o11114566642333o
o11122477423333o
o11222467433334o
o12224677743344o
.oo2224444344oo.
...oo333344oo...
.....oo34oo.....
.......oo.......'''),
    # GRUSHA: a crystal of snow
    'paldea_ice': ('58b0d8', 'ffffff', '''
.......oo.......
.....oo11oo.....
...oo111122oo...
.oo1111442222oo.
o11114455442223o
o11145455464223o
o11144555644233o
o11455566666433o
o11455556666433o
o11144566644333o
o11245466464334o
o12224466443344o
.oo2223443344oo.
...oo333344oo...
.....oo34oo.....
.......oo.......'''),
}


def hx(s):
    return tuple(int(s[i:i + 2], 16) for i in (0, 2, 4))


def mix(a, b, t):
    return tuple(round(a[i] + (b[i] - a[i]) * t) for i in range(3))


def ramp(base):
    """White->Col..->Black ramp, the games' own badge-palette shape."""
    w = (255, 255, 255)
    return {
        'c1': mix(w, base, 0.30),           # highlight
        'c2': mix(w, base, 0.62),           # light
        'c3': base,                          # body
        'c4': mix(base, (0, 0, 0), 0.35),   # shade
    }


def emit(img, path):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    img.save(path)


def gba_badge(sheet, i, base):
    """16x16 slice; palette indices 0=bg, 1..4 light->dark ramp, 15=outline."""
    tile = sheet.crop((i * 16, 0, i * 16 + 16, 16))
    r = ramp(base)
    lut = {1: r['c1'], 2: r['c2'], 3: r['c3'], 4: r['c4'], 15: OUTLINE[:3]}
    out = Image.new('RGBA', (16, 16), (0, 0, 0, 0))
    seen = set()
    for y in range(16):
        for x in range(16):
            p = tile.getpixel((x, y))
            seen.add(p)
            if p == 0:
                continue
            if p not in lut:
                raise SystemExit(f'unexpected palette index {p} in GBA badge {i}')
            out.putpixel((x, y), (*lut[p], 255))
    if seen == {0}:
        raise SystemExit(f'GBA badge slice {i} is empty')
    return out


def own_badge(sheet, i):
    """16x16 slice in the sheet's own colours; palette index 0 is the background."""
    tile = sheet.crop((i * 16, 0, i * 16 + 16, 16))
    pal = sheet.getpalette()
    out = Image.new('RGBA', (16, 16), (0, 0, 0, 0))
    for y in range(16):
        for x in range(16):
            p = tile.getpixel((x, y))
            if p:
                out.putpixel((x, y), (pal[p * 3], pal[p * 3 + 1], pal[p * 3 + 2], 255))
    return out


def gb_badge(sheet, row, base):
    """16x16 row; gray levels 255=transparent(color 0), 170/85 ramp, 0=outline."""
    tile = sheet.crop((0, row * 16, 16, row * 16 + 16))
    r = ramp(base)
    lut = {170: r['c2'], 85: r['c4'], 0: OUTLINE[:3]}
    out = Image.new('RGBA', (16, 16), (0, 0, 0, 0))
    seen = set()
    for y in range(16):
        for x in range(16):
            p = tile.getpixel((x, y))
            seen.add(p)
            if p == 255:
                continue
            if p not in lut:
                raise SystemExit(f'unexpected gray level {p} in GB badge row {row}')
            out.putpixel((x, y), (*lut[p], 255))
    if seen == {255}:
        raise SystemExit(f'GB badge row {row} is empty')
    return out


def drawn_badge(base, second, rows):
    a, b = ramp(hx(base)), ramp(hx(second))
    lut = {'o': OUTLINE[:3], **{str(i): a[f'c{i}'] for i in range(1, 5)}, **{str(i + 4): b[f'c{i}'] for i in range(1, 5)}}
    rows = rows.split()
    assert len(rows) == 16 and all(len(r) == 16 for r in rows), [len(r) for r in rows]
    out = Image.new('RGBA', (16, 16), (0, 0, 0, 0))
    for y, row in enumerate(rows):
        for x, ch in enumerate(row):
            if ch != '.':
                out.putpixel((x, y), (*lut[ch], 255))
    return out


def main():
    fr = Image.open(os.path.join(REF, 'pokefirered', 'graphics', 'trainer_card', 'badges.png'))
    em = Image.open(os.path.join(REF, 'pokeemerald', 'graphics', 'trainer_card', 'badges.png'))
    cr = Image.open(os.path.join(REF, 'pokecrystal', 'gfx', 'trainer_card', 'badges.png')).convert('L')
    assert fr.size == (128, 16) and em.size == (128, 16), 'GBA badge sheet shape changed'
    assert cr.size == (16, 176), 'Crystal badge sheet shape changed'

    made = {}
    for i, bid in enumerate(KANTO_ORDER):
        made[f'kanto_{bid}'] = gba_badge(fr, i, hx(COLORS[f'kanto_{bid}']))
    for i, bid in enumerate(HOENN_ORDER):
        made[f'hoenn_{bid}'] = gba_badge(em, i, hx(COLORS[f'hoenn_{bid}']))
    for row, bid in enumerate(CRYSTAL_ROWS):
        made[f'johto_{bid}'] = gb_badge(cr, row, hx(COLORS[f'johto_{bid}']))
    sn_path = os.path.join(REF, 'sinnoh-pokeemerald-expansion', 'graphics', 'trainer_card', 'badges.png')
    if os.path.isfile(sn_path):
        sn = Image.open(sn_path)
        assert sn.size == (128, 16), 'Sinnoh badge sheet shape changed'
        for i, bid in enumerate(SINNOH_ORDER):
            made[f'sinnoh_{bid}'] = own_badge(sn, i)
    else:   # (no Sinnoh checkout: keep the committed sprites)
        for bid in SINNOH_ORDER:
            made[f'sinnoh_{bid}'] = Image.open(os.path.join(OUT, f'sinnoh_{bid}.png')).convert('RGBA')

    assert set(made) == set(COLORS), 'badge set drifted from the color table'
    for name, art in DRAWN.items():
        made[name] = drawn_badge(*art)
    for name, img in made.items():
        emit(img, os.path.join(OUT, name + '.png'))

    # 4x contact sheet on the card blue, one row per region, for eyeballing
    order = ([f'kanto_{b}' for b in KANTO_ORDER]
             + [f'johto_{b}' for b in ['zephyr', 'hive', 'plain', 'fog', 'storm', 'mineral', 'glacier', 'rising']]
             + [f'hoenn_{b}' for b in HOENN_ORDER]
             + [f'sinnoh_{b}' for b in SINNOH_ORDER]
             + [f'unova_{b}' for b in UNOVA_ORDER]
             + [f'kalos_{b}' for b in KALOS_ORDER]
             + [f'alola_{b}' for b in ALOLA_ORDER] + [k for k in DRAWN if k.startswith(('galar_', 'hisui_', 'paldea_'))])
    assert set(order) == set(made), 'the contact sheet misses a badge'
    S, PAD = 64, 8
    sheet = Image.new('RGBA', (8 * (S + PAD) + PAD, -(-len(order) // 8) * (S + PAD) + PAD), (30, 54, 92, 255))
    for n, name in enumerate(order):
        big = made[name].resize((S, S), Image.NEAREST)
        x, y = (n % 8) * (S + PAD) + PAD, (n // 8) * (S + PAD) + PAD
        sheet.alpha_composite(big, (x, y))
    contact = os.path.join(HERE, 'data', 'badge_art_contact.png')
    emit(sheet, contact)
    print(f'wrote {len(made)} badges to {OUT}')
    print(f'contact sheet: {contact}')


if __name__ == '__main__':
    main()
