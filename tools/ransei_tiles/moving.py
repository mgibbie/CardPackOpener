"""What moves in Ransei, for tools/mapkit/moving.py (its head explains the words): plain data, no imports.

Seventeen kingdoms have seventeen ramps on the same drawings, so the inks are named by word (blue, white, fire ..) and not by colour."""
# The pace of Emerald's water, to the thousandth (16 turns of its timer): at a round 268 ours would fall behind the river beside it.
SLOW = {'n': 8, 'ms': 267.872}
GLEAM = {'name': 'gleam', 'do': 'pulse', 'a': 1, 'by': 'xy', 'long': 48, 'shape': 'run', 'n': 8, 'ms': 201, 'rest': 8}
FIRE = {'name': 'fire', 'do': 'sway', 'ink': 'fire glow !dark', 'a': 1.2, 'lift': 1, 'long': 9, 'n': 6, 'ms': 134}
COLD = {'name': 'cold_fire', 'do': 'sway', 'ink': 'blue white violet pale !dark', 'a': 1.2, 'lift': 1, 'long': 12, 'n': 6, 'ms': 201}
LAMP = {**GLEAM, 'name': 'lamp', 'by': 'r', 'long': 16, 'ink': 'glow blue red violet gold !dark'}
HANGS = {'name': 'lantern', 'do': 'sway', 'hold': 'top', 'ink': 'red white gold fire glow violet', 'a': 1, 'long': 999, 'n': 6, 'ms': 335}
# (a banner hangs close to its pole: swung aside it would thicken the pole, so its hem lifts)
CLOTH = {'name': 'banner', 'do': 'sway', 'hold': 'top', 'a': 0, 'lift': .8, 'long': 999, 'n': 6, 'ms': 335, 'ink': 'red blue white gold green violet'}
RIBBONS = {'name': 'ribbons', 'do': 'sway', 'hold': 'top', 'a': 1.2, 'long': 40, 'n': 8, 'ms': 268, 'ink': 'red blue white gold violet !dark !#b08860 !#74503c !#bc8858'}
FLOWERS = {'name': 'flowers', 'do': 'sway', 'ink': 'any !green', 'a': 1, 'hold': 'none', 'long': 999, 'n': 4, 'ms': 402}
REEDS = {'name': 'reeds', 'do': 'sway', 'ink': 'green gold red fire dark', 'a': 1.2, 'long': 200, 'together': True, 'n': 6, 'ms': 335}
STEAM = {'name': 'steam', 'do': 'sway', 'hold': 'bottom', 'ink': 'white pale', 'a': 1.2, 'long': 24, 'n': 8, 'ms': 268}
CRYSTAL = {**GLEAM, 'name': 'crystal', 'ink': 'violet pale white blue'}
BREATH = {**GLEAM, 'name': 'light', 'by': 'r', 'long': 24, 'rest': 4}
CLOUD = {'name': 'cloud_sea', 'do': 'swell', 'ink': 'white pale blue', 'ax': 1.2, 'ay': .6, 'n': 8, 'ms': 402}
LAVA = {'name': 'lava', 'do': 'swell', 'ink': 'fire glow', 'ax': 1.2, 'ay': .6, 'n': 8, 'ms': 268}
WET = 'blue white'


def falls(wide, high, top, foot):        # a fall runs between its lip and the foam at its foot; the stone at its sides stays
    return {'name': 'fall', 'do': 'roll', 'ink': WET, 'n': 8, 'ms': SLOW['ms'] / 2, 'tex': top, 'part': [[0, top, wide, foot]], 'also': [
        {'do': 'swell', 'ink': WET, 'ax': 0, 'ay': .8, 'part': [[0, 0, wide, top]]},
        {'do': 'swell', 'ink': WET, 'ax': 0, 'ay': 1.4, 'part': [[0, foot, wide, high]]}]}


def water(name, **more):
    return {**SLOW, 'name': name, 'do': 'swell', 'ink': WET, 'ax': 1.2, **more}


MOVES = [
    # falls, fountains and springs
    (r'_ransei_', r'^high waterfall', falls(32, 64, 8, 52)),
    (r'_ransei_', r'^broad waterfall', falls(32, 48, 8, 36)),
    (r'_ransei_dragnor_ravine$', r'^fall that blows up', {'name': 'fall', 'do': 'roll', 'way': 'up', 'ink': WET, 'tex': 24, 'part': [[0, 12, 80, 84]], 'n': 8, 'ms': SLOW['ms'] / 2}),
    (r'_ransei_cloudfoot$', r'^cloud that falls', {'name': 'cloud_fall', 'do': 'roll', 'ink': 'white pale blue', 'tex': 24, 'part': [[3, 18, 61, 64]], 'n': 8, 'ms': 201}),
    (r'_ransei_', r'^(fountain|spring that heals|beast that spouts)$', water('fountain', ay=.8)),
    (r'_ransei_', r'^(hot spring on the line|pool in the floor|ring in the pool)$', water('pool')),
    (r'_ransei_', r'^L:O a sea of cloud', CLOUD),
    # lava, fire and steam
    (r'_ransei_', r'^L:l lava', LAVA),
    (r'_ransei_', r'^lava fall', {'name': 'lava_fall', 'do': 'roll', 'ink': 'fire glow', 'n': 8, 'ms': 268}),
    (r'_ransei_', r'^((short )?glowing cracks?|glow of the fire on the floor)', {**BREATH, 'name': 'embers', 'ink': 'fire glow red'}),
    (r'_ransei_', r'^(bowl of fire|pillar of fire|fire bowl|camp fire|hearth|furnace$)', FIRE),
    (r'_ransei_', r'^(white fire|blue fire in a basket|(pink )?floating flame)', COLD),
    (r'_ransei_', r'^(mound of candles|three candles|candle on a stone|candles on|lit candles)', {**FIRE, 'name': 'candle', 'a': .8, 'long': 6}),
    (r'_ransei_in_frost$', r'^pot that steams', STEAM),
    # lamps
    (r'_ransei_', r'^(red gate with lanterns|violet lantern|paper lamp)', HANGS),
    (r'_ransei_', r'^(blue|pink|violet|gold|round) lamp|^(lit lantern|lantern|lamp tower|bridge lamp|canopy of lamps|great tree of lights|neon sign|yellow light in the road|strip of light)', LAMP),
    # cloth and silk
    (r'_ransei_', r'^((low |dark )?banner|tower with a banner|silk on a pole)', CLOTH),
    (r'_ransei_', r'^(pole with ribbons|(short )?rope of ribbons|curtain of (white )?silk)', RIBBONS),
    # (the kite alone: what holds its string stands still)
    (r'_ransei_', r'^(blue kite|kite on)', {**RIBBONS, 'name': 'kite', 'hold': 'none', 'long': 999, 'ink': 'red blue white dark', 'part': [[0, 0, 32, 21]]}),
    (r'_ransei_', r'^kite with', {**RIBBONS, 'name': 'kite', 'ink': 'blue !dark', 'part': [[0, 34, 30, 96], [50, 34, 80, 96]]}),
    # lights that are no fire
    (r'_ransei_', r'^((blue|violet|gold|red|white) light on a pillar|line of cold light|(long )?crack full of light|rod for the lightning|plate of light|plate that leads away|tank with a light|machine with a screen)', {**BREATH, 'ink': 'blue white violet gold pale red glow'}),
    (r'_ransei_', r'^pillar of lightning', {'name': 'sparks', 'do': 'twinkle', 'ink': 'blue white glow', 'spot': 80, 'n': 8, 'ms': 134}),
    (r'_ransei_', r'^((small |tall )?glowing mushrooms?|(great )?glowing fern)', {**BREATH, 'ink': 'blue green glow pale'}),
    # crystals
    (r'_ransei_', r'^((small )?crystals|pink crystals?)( on .*)?$', CRYSTAL),
    # (a tall one repeats its tiles downward: a gleam aslant would break into teeth, so it goes across)
    (r'_ransei_', r'^(great crystals|great pink crystal|crystal with faces)', {**CRYSTAL, 'by': 'x'}),
    # green things in the wind
    (r'_ransei_', r'^L:f ', FLOWERS),
    (r'_ransei_', r'^(more )?reeds', REEDS),
]
STILL = [
    (r'_ransei_aurora$', r'^water wheel', 'its four quarters are one drawing, mirrored: tools/hisui_tiles/moving_wheel.py --region RANSEI turns it, always run after the kit'),
    (r'_ransei_', r'^L:[pRH] ', "the banks of a river, a lake or a field; the water between them is the game's own and moves by itself"),
    (r'_ransei_', r'^L:i the frozen stream', 'a stream frozen over: ice does not run'),
    (r'_ransei_', r'^(rock in the (sea|water)|(low |broad )?stack (in the sea|with)|arch in the sea|pillar in the sea|bell tower in the sea|rowing boat|lotus|otter of stone)', "stone or wood; the water round it is the game's own and moves by itself"),
    (r'_ransei_', r'^(wall of ice|frozen|fall that froze|needle of ice|great needle of ice|bridge of ice)', 'ice: it stands still'),
    (r'_ransei_', r'^((small )?cooled lava|cold furnace|dead lantern|dark lighthouse|still funnel|empty tank)', 'its fire went out long ago'),
    (r'_ransei_', r'^(wide )?cave mouth closed by fallen rock', 'rock that fell, no fall of water'),
    (r'_ransei_', r'^(bridge in the water|bell in the water|stepping stones)', 'it lies under still water'),
]
