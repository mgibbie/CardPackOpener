"""What moves in Hisui, for tools/mapkit/moving.py (its head explains the words): plain data, no imports.

This table is for JUBILIFE VILLAGE, the OBSIDIAN FIELDLANDS and the sets every land uses (cave, lake, tents). The other
lands have theirs in moving_mac.py; so a row here names its sets. The village's water wheel is turned by moving_wheel.py,
which runs after this table and adds its film to the village's."""
# The pace of Emerald's water, to the thousandth (16 turns of its timer): at a round 268 ours would fall a whole picture behind
# the river beside it in under ten minutes.
SLOW = {'n': 8, 'ms': 267.872}
FIRE = {'name': 'fire', 'do': 'sway', 'ink': '#ee6c2c #fcc048 #fff8b8', 'a': 1.3, 'lift': 1, 'long': 9, 'n': 6, 'ms': 134}
REEDS = {'name': 'reeds', 'do': 'sway', 'ink': 'green red fire dark #948474', 'a': 1.2, 'long': 200, 'together': True, 'n': 6, 'ms': 335}
LAMP = {'name': 'lamp', 'do': 'swell', 'ax': 0, 'ay': .9, 'long': 999, 'n': 6, 'ms': 268, 'rest': 2}
FLOWERS = {'name': 'flowers', 'do': 'sway', 'a': 1, 'hold': 'none', 'long': 999, 'n': 4, 'ms': 402}
GRASS = {'name': 'tall_grass', 'do': 'sway', 'a': 1, 'hold': 'none', 'long': 999, 'n': 6, 'ms': 335, 'rest': 2}
CLOTH = {'name': 'cloth', 'do': 'sway', 'hold': 'top', 'a': .8, 'long': 60, 'n': 6, 'ms': 335}
HUNG = '#fffaf0 #e4dccc #4c78b4 #2c4a80 #34282a'
ORE = {'name': 'ore', 'do': 'pulse', 'a': 1, 'by': 'xy', 'long': 32, 'shape': 'run', 'n': 8, 'ms': 201, 'rest': 8}
LINE = {'name': 'line_of_water', 'do': 'pulse', 'ink': '#3c6ca0 #4c98c8 #78c8e4 #b0ecf4', 'ramp': '#3c6ca0 #4c98c8 #78c8e4 #b0ecf4 #f4ffff',
        'a': 2, 'long': 176, 'shape': 'run', 'n': 16, 'ms': 168, 'rest': 8}
FALL = {'name': 'fall', 'do': 'roll', 'ink': '#c0ecf4 #ffffff #6cb4dc #e4f8f8 #5ca4d4', 'n': 8, 'ms': SLOW['ms'] / 2}
HONEY = {'name': 'honey', 'do': 'swell', 'ink': '#f8b828 #ffe88c', 'ax': 1.2, 'long': 32, 'n': 8, 'ms': 402}      # thick: its lights slide a pixel, slowly


def lit(*ink):                           # a lamp: the glow behind its paper stands a little higher, then lower
    return {**LAMP, 'ink': ' '.join(ink)}


def glow(low, high, part):              # a lamp: the bright middle grows by a pixel, then draws in
    return {'name': 'lamp', 'do': 'pulse', 'shape': 'up', 'ink': low, 'ramp': f'{low} {high}', 'part': [part], 'n': 6, 'ms': 268, 'rest': 2}


def flames(*ramp, **more):               # a fire in a hearth: the flames climb, stone and wood stay
    return {'name': 'fire', 'do': 'sway', 'ink': ' '.join(ramp), 'a': 1.2, 'lift': 1, 'long': 9, 'n': 6, 'ms': 134, **more}


def ore(*ramp, **more):                  # a light goes over the ore, then it rests
    return {**ORE, 'ink': ' '.join(ramp), 'ramp': ' '.join(ramp), **more}


def fall(wide):                          # a broad fall, 64 high: its lines run down, foam stands at its foot
    return {**FALL, 'tex': 8, 'part': [[0, 8, wide, 48]], 'also': [
        {'do': 'roll', 'ink': '#6cb4dc #5ca4d4', 'tex': 8, 'part': [[0, 48, wide, 56]]},
        {'do': 'swell', 'ink': FALL['ink'], 'ax': 0, 'ay': .8, 'part': [[0, 0, wide, 8]]},
        {'do': 'swell', 'ink': FALL['ink'], 'ax': 0, 'ay': 1.4, 'part': [[0, 56, wide, 64]]}]}


MOVES = [
    # falls
    (r'_hisui_heights$', r'^broad waterfall', fall(128)),
    (r'_hisui_lake$', r'^broad waterfall', fall(64)),
    (r'_hisui_fieldlands$', r'^low waterfall', {**FALL, 'part': [[3, 8, 45, 22]], 'tex': 14, 'long': 8, 'also': [
        {'do': 'swell', 'ink': FALL['ink'], 'ax': 0, 'ay': .8, 'part': [[3, 0, 45, 8]]},
        {'do': 'swell', 'ink': FALL['ink'], 'ax': 0, 'ay': 1.2, 'part': [[3, 22, 45, 32]]}]}),
    # the sea and the lake
    (r'_hisui_(shore|fieldshore|flats)$', r'^L:~ ', {**SLOW, 'name': 'edge_of_the_deep', 'do': 'swell', 'ink': '#34a0bc #44acc2 #5ca4d4 #6cb4dc', 'ax': 1, 'ay': .8, 'share': True}),
    (r'_hisui_lake$', r'^L:Q ', {**SLOW, 'name': 'deep_water', 'do': 'swell', 'ink': '#346ba9 #4887be', 'ax': 1.2, 'share': True}),
    (r'_hisui_flats$', r'^L:e ', {**SLOW, 'name': 'foam_on_the_sand', 'do': 'swell', 'ink': '#ffffff #d4f4f0', 'ax': 1, 'ay': 1}),
    (r'_hisui_fieldshore$', r'^reef', {**SLOW, 'name': 'foam', 'do': 'swell', 'ink': '#ffffff #e4f8f8 #5ca4d4', 'ax': 1.4, 'ay': .6, 'part': [[0, 16, 48, 32]]}),
    (r'_hisui_heights$', r'^black needles', {**SLOW, 'name': 'foam', 'do': 'swell', 'ink': '#ffffff #c0ecf4 #5ca4d4', 'ax': 1.4, 'ay': .6, 'part': [[0, 42, 32, 64]]}),
    (r'_hisui_heights$', r'^black needle', {**SLOW, 'name': 'foam', 'do': 'swell', 'ink': '#ffffff #c0ecf4 #5ca4d4', 'ax': 1.4, 'ay': .6, 'part': [[0, 18, 16, 32]]}),
    (r'_hisui_shore$', r'^fishing boat', {**SLOW, 'name': 'foam', 'do': 'swell', 'ink': '#c4f4f0 #ffffff', 'ax': 1.4, 'ay': .6, 'part': [[0, 70, 80, 80]]}),
    (r'_hisui_rooms$', r'^open window to the river', {**SLOW, 'name': 'river', 'do': 'swell', 'ink': '#64a4c4 #9cd0e0 #d4f0f4', 'body': '#64a4c4', 'ax': 1.2, 'wink': True, 'part': [[4, 12, 46, 23]]}),
    # the lines of water in the floor of VERITY CAVERN, and what stands in its water
    # One light: it leaves the pool, runs along the line (turns 1 to 5), goes inward over the sign from ring to ring
    # (5 to 14) and kindles its heart; then the floor rests. The three keep one clock. (A pulse takes its middle as y, x.)
    (r'_hisui_cavern$', r'^sign of water in the floor', {**LINE, 'by': '-r', 'middle': (63.5, 79.5), 'flat': 1.25, 'long': 118, 'not': [[72, 57, 88, 71]], 'also': [
        {'do': 'pulse', 'by': 'x', 'long': 91, 'a': 2, 'shape': 'run', 'ink': LINE['ink'], 'ramp': LINE['ramp'], 'part': [[72, 57, 88, 71]]}]}),
    (r'_hisui_cavern$', r'^line of water, downward', {**LINE, 'by': 'y'}),
    (r'_hisui_cavern$', r'^line of water, across', {**LINE, 'by': 'x'}),
    (r'_hisui_cavern$', r'^pillar and its picture in the water', {**SLOW, 'name': 'picture_in_the_water', 'do': 'swell', 'ink': '#34508c #4c78b4 #446ca8 #90c0e0 #3c6098 #78c8e4', 'ax': 1.2, 'part': [[0, 64, 48, 112]]}),
    # fire
    (r'_hisui_(fieldlands|heartwood)$', r'^torch', {**FIRE, 'part': [[3, 0, 13, 10]]}),
    (r'_hisui_(fieldlands|heights)$', r'^camp fire', {**FIRE, 'part': [[5, 0, 28, 24]]}),
    (r'_hisui_cave$', r'^burning torch in its light', {**FIRE, 'part': [[34, 12, 47, 26]]}),
    (r'_hisui_cave$', r'^burning torch', {**FIRE, 'part': [[3, 0, 13, 10]]}),
    (r'_hisui_rooms$', r'^sunken hearth', flames('#e05a28', '#fca83c', '#fff0a0', part=[[14, 16, 34, 33]])),
    (r'_hisui_rooms$', r'^stove', flames('#e05a28', '#fca83c', '#fff0a0', part=[[4, 20, 12, 29], [19, 20, 27, 29]])),
    (r'_hisui_tents$', r'^hearth in the round', flames('#e05a28', '#fca83c', '#fff0a0', part=[[12, 16, 33, 32]])),
    (r'_hisui_shops$', r'^forge', flames('#e05a28', '#fca83c', '#fff0a0', '#98302c', part=[[8, 24, 40, 36]])),
    # lamps
    (r'_hisui_(village|shore)$', r'^lamp', lit('#fcc048', '#fff8b8')),
    (r'_hisui_(hall|rooms|shops)$', r'^paper lamp', glow('#fca83c', '#fff0a0', [3, 11, 10, 18])),
    (r'_hisui_tents$', r'^small lantern', glow('#fca83c', '#fff0a0', [5, 8, 11, 12])),
    (r'_hisui_tents$', r'^lamp in a shell', lit('#e05a28', '#fca83c', '#fff0a0')),
    (r'_hisui_village$', r'^galaxy hall', {**CLOTH, 'name': 'banner', 'long': 999, 'ink': '#4c78b4 #2c4a80 #fffaf0 #34282a', 'part': [[66, 104, 79, 146], [178, 104, 191, 146]]}),
    # cloth that hangs free
    # (its sheets are drawn from mirrored halves, so they cannot swing aside: their hems lift)
    (r'_hisui_village$', r'^clothesline', {**CLOTH, 'a': 0, 'lift': .6, 'n': 8, 'ms': 402, 'ink': HUNG, 'part': [[24, 7, 41, 18]], 'also': [
        {'do': 'sway', 'hold': 'top', 'a': 0, 'lift': -.5, 'ink': HUNG, 'part': [[8, 7, 23, 22], [42, 7, 57, 22]]}]}),
    (r'_hisui_village$', r'^shop', {**CLOTH, 'name': 'door_cloth', 'ink': '#4468ac', 'part': [[33, 50, 48, 60]]}),
    (r'_hisui_hall_roof$', r'^flag', {**CLOTH, 'name': 'flag', 'side': True, 'a': 1.2, 'ink': '#5084c4 #2e4e88 #ffffff #24303c', 'long': 999, 'ms': 201, 'part': [[7, 5, 32, 29]]}),
    # ore, crystals, honey
    (r'_hisui_cave$', r'^(lump of ore|crystals in the ground|glitter in the wall), blue', ore('#2c60b0', '#58b0ec', '#b8ecfc', '#ffffff')),
    (r'_hisui_cave$', r'^(lump of ore|crystals in the ground|glitter in the wall), red', ore('#9c2c3c', '#ec5844', '#ffb898')),
    (r'_hisui_cave$', r'^(lump of ore|crystals in the ground|glitter in the wall), gold', ore('#a86c28', '#f0b83c', '#fff0a0')),
    (r'_hisui_(heartwood|fieldshore)$', r'^fire ore', ore('#e0c078', '#fffaf0')),
    (r'_hisui_flats$', r'^fire ore', ore('#e0c078', '#fcc048', '#fff8b8')),
    (r'_hisui_(heartwood|heights)$', r'^thunder ore', ore('#b88a5c', '#e0c078', '#fffaf0')),
    (r'_hisui_(fieldshore|lake)$', r'^water ore', ore('#2c4a80', '#4c78b4', '#fffaf0')),
    (r'_hisui_hive$', r'^L:p ', {**HONEY, 'body': '#f8b828', 'ink': '#f8b828 #ffe88c #d88414', 'ax': 1.4}),
    (r'_hisui_hive$', r'^cells that glow in the wall', {'name': 'cells', 'do': 'pulse', 'a': 1, 'shape': 'run', 'n': 9, 'ms': 268, 'rest': 6, 'ink': '#ffd850 #fff098 #fff0b8', 'ramp': '#f8b828 #ffd850 #fff098 #fff0b8 #fffce0', 'by': 'y', 'long': 48}),
    (r'_hisui_hive$', r'^comb where the queen sits', {'name': 'comb', 'do': 'pulse', 'by': 'r', 'middle': (34, 40), 'long': 56, 'shape': 'run', 'a': 1, 'n': 9, 'ms': 268, 'rest': 5, 'ink': '#ffd850 #fff098', 'ramp': '#ffd850 #fff098 #fffce0'}),
    (r'_hisui_hive$', r'^honey on the floor', HONEY),
    # green things in the wind
    (r'_hisui_(shore|fieldlands|heartwood|heights|fieldshore|flats|lake)$', r'^L:, ', {**GRASS, 'ink': '#c4e070 #b0cc74 #8cb454'}),
    (r'_hisui_(shore|flats)$', r'^L:; ', {**GRASS, 'name': 'dune_grass', 'ink': '#74a054 #b0cc74', 'hold': 'bottom', 'long': 200}),
    (r'_hisui_(village|shore|fieldlands|heartwood|heights|fieldshore|flats|lake)$', r'^L:f ', {**FLOWERS, 'ink': '#ffffff #f8e070'}),
    (r'_hisui_fieldlands$', r'^L:1 ', {**FLOWERS, 'ink': '#e05860 #ffffff #f8e070'}),
    (r'_hisui_fieldlands$', r'^L:2 ', {**FLOWERS, 'ink': '#6c84e4 #e4d8ff #f8e070'}),
    (r'_hisui_fieldlands$', r'^L:3 ', {**FLOWERS, 'ink': '#f4c840 #fff8d8 #c87830'}),
    (r'_hisui_fieldlands$', r'^L:4 ', {**FLOWERS, 'ink': '#f094c0 #fff0f4 #f8e070'}),
    (r'_hisui_(shore|fieldlands|fieldshore|flats|lake)$', r'^(more )?reeds', REEDS),
    (r'_hisui_(shore|lake)$', r'^lily pads', {**SLOW, 'name': 'lily_pads', 'do': 'sway', 'ink': '#b0cc74 #284c3c #74a054 #c4e070 #305a38 #88b84c #ffffff #f0a0c0', 'a': 1, 'hold': 'none', 'together': True, 'long': 48}),
]
STILL = [
    (r'_hisui_village$', r'^water wheel', 'its four quarters are one drawing, mirrored, so no row here can turn it: moving_wheel.py does'),
    (r'_hisui_cavern$', r'^flat stone in the water', "stone; the water round it is the game's own and moves by itself"),
    (r'_hisui_heartwood$', r'^pool of light', 'sun on the floor of the wood, no water'),
    (r'_hisui_(village|shore|fieldlands|heartwood|heights|fieldshore|flats|lake)$', r'^L:p ', "a river's banks; the water between them is the game's own and moves by itself"),
    (r'_hisui_(heartwood|lake)$', r'^L:O ', "the banks of a pool, a stream or the lake; the water between them is the game's own and moves by itself"),
    (r'_hisui_shore$', r'^L:o ', "a rim of pebbles; the water inside it is the game's own and moves by itself"),
    (r'_hisui_village$', r'^L:I ', 'logs rammed into the river bed, they stand fast; the river between them moves by itself'),
    (r'_hisui_(fieldlands|fieldshore)$', r'^L:K ', 'a cliff of dry rock; only its name speaks of a lake'),
    (r'_hisui_(cave|cavern)$', r'^L:p ', "the banks of a pool; the water between them is the game's own and moves by itself"),
]
