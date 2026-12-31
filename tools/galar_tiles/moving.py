"""What moves in Galar, for tools/mapkit/moving.py (its head explains the words): plain data, no imports."""
SLOW = {'n': 8, 'ms': 268}      # the pace of Emerald's water
POOL = {**SLOW, 'name': 'pool', 'do': 'swell', 'ink': 'blue white', 'body': 'auto', 'ax': 1.2, 'wink': True}
FIRE = {'name': 'fire', 'do': 'sway', 'ink': 'fire white', 'a': 1.3, 'lift': 1, 'long': 9, 'n': 6, 'ms': 134}
CANDLE = {'name': 'candle', 'do': 'sway', 'ink': '#ffffff #e0a83c #f8e078', 'a': .8, 'lift': .7, 'long': 7, 'n': 6, 'ms': 201}
REEDS = {'name': 'reeds', 'do': 'sway', 'ink': 'green red fire dark', 'a': 1.2, 'long': 60, 'n': 6, 'ms': 335}
STEAM = {'name': 'steam', 'do': 'sway', 'a': 1.6, 'long': 22, 'n': 8, 'ms': 268}
LAMP = {'name': 'lamp', 'do': 'pulse', 'a': 1, 'shape': 'up', 'n': 6, 'ms': 268, 'rest': 4}
FLOWERS = {'name': 'flowers', 'do': 'sway', 'a': 1, 'hold': 'none', 'together': True, 'long': 32, 'n': 4, 'ms': 402}
FLAG = {'name': 'flag', 'do': 'sway', 'side': True, 'hold': 'top', 'a': 1.2, 'long': 22, 'n': 6, 'ms': 201}
LINE = {'name': 'line_of_light', 'do': 'pulse', 'a': 1, 'by': 'xy', 'long': 16, 'shape': 'run', 'n': 8, 'ms': 201}
CRYSTAL = {'name': 'crystal', 'do': 'pulse', 'ink': 'any !dark', 'a': 1, 'by': 'xy', 'long': 48, 'shape': 'run', 'n': 8, 'ms': 201, 'rest': 8}
STARS = {'name': 'stars', 'do': 'twinkle', 'n': 10, 'ms': 268}
FALL = {'name': 'fall', 'do': 'roll', 'ink': 'blue white', 'n': 8, 'ms': 134}


def pool(body='auto', **more):
    return {**POOL, 'body': body, **more}


def beam(*ink, **more):                  # the light that stands in a den: its edges lick, no bars run through it
    return {'name': 'den_light', 'do': 'sway', 'ink': ' '.join(ink), 'a': 1.3, 'lift': 1, 'long': 18, 'n': 8, 'ms': 134, **more}


def flames(*ramp, **more):               # a fire behind a door: the flames climb, the frame stays
    return {'name': 'fire', 'do': 'pulse', 'ink': ' '.join(ramp), 'ramp': ' '.join(ramp), 'a': 1, 'by': 'x', 'long': 7, 'n': 6, 'ms': 134, **more}


def glow(*ink, **more):                  # the light on the ground round a mushroom breathes, the cap stands
    return {'name': 'glow', 'do': 'rings', 'ink': ' '.join(ink), 'a': 1.6, 'long': 0, 'n': 8, 'ms': 268, **more}


MOVES = [
    # water out of doors
    (r'_viaduct$', r'^L:Y ', {**SLOW, 'name': 'river', 'do': 'glint', 'ink': '#c8e4f4', 'lap': '#e0eef0', 'at': [(4, 5)]}),
    (r'_mission_pipes$', r'^L:~ ', {**POOL, 'name': 'gutter', 'wink': False}),
    (r'_lakeland$', r'^L:~ ', {**SLOW, 'name': 'lake_shore', 'do': 'swell', 'ink': '#5c9cc4 #86c0dc #d2ecf4 #ffffff', 'ax': 1, 'ay': .8, 'share': True}),
    (r'_marsh$', r'^L:o ', pool('#90d0d4', name='marsh_pool')),
    (r'_focuswood$', r'^L:o ', pool('#94ccc0', name='wood_pool')),
    (r'.', r'^L:p (still water|water between)', POOL),
    (r'_outskirts$', r'^beck falls', {**FALL, 'part': [[0, 16, 32, 46]], 'tex': 16, 'also': [
        {'do': 'swell', 'ink': 'blue white', 'ax': 0, 'ay': .8, 'part': [[0, 0, 32, 10]]},
        {'do': 'swell', 'ink': 'blue white', 'ax': 0, 'ay': 1.4, 'part': [[0, 48, 32, 64]]}]}),
    (r'_lakewall$', r'^weir$', {**SLOW, 'name': 'weir', 'do': 'swell', 'ink': 'blue white', 'ax': 0, 'ay': 1.6, 'long': 8, 'ms': 134, 'part': [[0, 0, 64, 24]]}),
    (r'_(riverbank|grottored)$', r'^rapids', {**SLOW, 'name': 'rapids', 'do': 'swell', 'ink': '#ffffff #d2ecf4 #86c0dc #5c9cc4 #50a4d8 #a4e0fc #d8f4ff', 'ax': 1.6, 'ay': .8, 'ms': 134}),
    (r'_grottored$', r'^L:f ', {**SLOW, 'name': 'rapids', 'do': 'swell', 'ink': '#ffffff #d2ecf4 #86c0dc #5c9cc4 #50a4d8 #a4e0fc #d8f4ff', 'ax': 1.6, 'ay': .8, 'ms': 134}),
    (r'_dojoyard$', r'^river mouth', {**SLOW, 'name': 'river_mouth', 'do': 'swell', 'ink': '#48a4e0 #247a9c #2a6ea8', 'ax': 1, 'ay': .8, 'part': [[10, 36, 68, 48]]}),
    (r'_ballimere$', r'^red leaves adrift', {**SLOW, 'name': 'leaves', 'do': 'sway', 'ink': '#d45c4c #f0cc74 #52606c #9ce4d0', 'a': 1, 'hold': 'none', 'together': True, 'long': 32}),
    (r'_ballimere$', r'^river mouth', {**SLOW, 'name': 'river_mouth', 'do': 'swell', 'ink': '#5c9cc4 #86c0dc #66c8b4 #9ce4d0', 'ax': 1.4}),
    (r'_mill_terrace$', r'^fountain', {**SLOW, 'name': 'fountain', 'do': 'rings', 'ink': '#8cc0de #cceaf4', 'a': 1, 'long': 12, 'middle': (31.5, 38), 'flat': 1.8, 'part': [[8, 28, 57, 54]], 'also': [
        {'do': 'roll', 'ink': '#cceaf4 #ffffff', 'part': [[15, 20, 26, 42], [39, 20, 50, 42]], 'runs': True}]}),
    (r'_wyndon$', r'^fountain', {**SLOW, 'name': 'fountain', 'do': 'swell', 'ink': '#8cccec #c4ecf8', 'body': '#8cccec', 'ax': 1.2, 'wink': True, 'part': [[18, 56, 95, 93]]}),
    (r'_circhester$', r'^bath', {**SLOW, 'name': 'bath', 'do': 'pulse', 'ink': '#ffffff #ecf6fa #f8fcff #c4d2e6', 'ramp': '#c4d2e6 #ecf6fa #ffffff', 'a': 1, 'by': '-y', 'long': 24, 'part': [[38, 36, 68, 86], [70, 54, 100, 101], [100, 30, 132, 78]]}),
    # water in caves
    (r'_cavewet$', r'^L:u ', {**SLOW, 'name': 'deep_water', 'do': 'swell', 'ink': '#1c5478 #183c64', 'ax': 1.2, 'share': True}),
    (r'_(grotto|grottored|pillarhall)$', r'^L:u ', {**SLOW, 'name': 'cave_water', 'do': 'swell', 'ink': '#50a4d8 #3c88c0', 'ax': 1.2, 'share': True}),
    (r'_cavewet$', r'^L:U ', {**SLOW, 'name': 'light_in_water', 'do': 'glint', 'ink': '#4cacb8', 'lap': '#8cdce0', 'at': [(4, 5), (11, 11)]}),
    (r'_(grotto|grottored)$', r'^L:U ', {**SLOW, 'name': 'light_in_water', 'do': 'glint', 'ink': '#e4f8ff', 'lap': '#8cd4f8', 'at': [(4, 5), (11, 11)]}),
    (r'_icespring$', r'^L:h ', {**SLOW, 'name': 'hot_spring', 'do': 'glint', 'ink': '#7ce8d8', 'lap': '#c4fcec', 'at': [(3, 5), (11, 12)]}),
    (r'_grottored$', r'^river mouth', {**SLOW, 'name': 'river_mouth', 'do': 'swell', 'ink': 'blue white !dark', 'ax': 1.2, 'part': [[0, 28, 96, 48]]}),
    # steam
    (r'_icespring$', r'^steam', {**STEAM, 'ink': '#cce4f0 #ecf8fc #a4c8dc'}),
    (r'_icecave$', r'^steam', {**STEAM, 'ink': '#cce4f0 #ecf8fc #a4c8dc'}),
    (r'_snow$', r'^steam', {**STEAM, 'ink': '#ffffff #c4d2e6 #98acca #f8fcff #d8e2ee', 'part': [[4, 2, 30, 39]], 'least': 6}),
    (r'_mill_(terrace|canal)$', r'^chimney', {**STEAM, 'name': 'chimney_steam', 'ink': '#ffffff #e2e4ea', 'part': [[0, 0, 32, 17]], 'a': 1.3, 'long': 16}),
    (r'_goods$', r'^nine jars', {**STEAM, 'ink': '#ffffff #e8e4ec #c4c4d8 #e4dce8', 'part': [[0, 0, 144, 15]], 'a': 1, 'long': 12, 'hold': 'none'}),
    # fire
    (r'.', r'^camp fire', FIRE),
    (r'_homes$', r'^hearth', {**FIRE, 'part': [[14, 30, 33, 40]]}),
    (r'_homes$', r'^stove', flames('#d8543c', '#ff9038', '#ffe880', part=[[9, 22, 23, 35]])),
    (r'_homes$', r'^healing stove', flames('#d8543c', '#ff9038', '#ffe880', '#fffcf0', part=[[24, 20, 41, 34]])),
    (r'_snowhalt$', r'^iron stove', flames('#943438', '#dc5c3c', '#f8a848', '#ffe88c', part=[[17, 46, 31, 59]])),
    (r'_study$', r'^stove', flames('#b43952', '#ee6262', '#eeac39', '#ffe673', part=[[8, 45, 25, 54]])),
    (r'_inns$', r'^great stove', flames('#ec6060', '#f09848', '#fce078', '#ffffff', part=[[24, 28, 40, 47]])),
    (r'_dojorooms$', r'^great pot', {**FIRE, 'ink': '#a43c38 #e46c4c #f09c3c #fcd860', 'part': [[12, 64, 84, 81]]}),
    (r'_vault$', r'^torch', {**FIRE, 'ink': '#dc5458 #e0a840 #fce078 #fffcf0', 'part': [[2, 0, 14, 15]], 'a': 1, 'lift': 0, 'long': 28}),
    (r'_(mission_grass|pitch_motostoke)$', r'^(great )?brazier', {**FIRE, 'ink': '#c83c30 #f06830 #f8a838 #fce860 #fffce0', 'part': [[0, 0, 48, 33]], 'a': 1.8, 'long': 18}),
    (r'_dojotowers$', r'^tall candle', {**CANDLE, 'part': [[5, 2, 11, 8]]}),
    (r'_dojotowers$', r'^bench of candles, burnt', {**CANDLE, 'part': [[0, 6, 48, 18]], 'ink': '#e0a83c #f8e078'}),
    (r'_dojotowers$', r'^bench of candles', {**CANDLE, 'part': [[0, 4, 48, 17]], 'ink': '#e0a83c #f8e078'}),
    # dens
    (r'.', r'^den red', beam('#e8445c', '#ff9c94', '#fff0e4', part=[[12, 0, 36, 62]])),
    (r'.', r'^den purple', beam('#a04ce0', '#dca0fc', '#fcecff', part=[[12, 0, 36, 62]])),
    (r'_lairden$', r'^great den', beam('#f868b8', '#ffa8dc', '#ffe0f4', '#ffffff', a=1.8, long=30)),
    (r'_lair$', r'^gate to the den', {**LINE, 'ink': '#a02c78 #f05cac #ffb0dc #ffffff', 'ramp': '#a02c78 #f05cac #ffb0dc #ffffff', 'shape': 'wave', 'by': '-y', 'long': 64}),
    # lights
    (r'_(circhester|wyndon.*|mill_.*|motostoke|hammer.*|hulbury|wedgehurst|outskirts|icebay|whitehill|rosetower)$', r'^street lamp', {**LAMP, 'ink': '#e2ae42 #ffe88c', 'ramp': '#e2ae42 #ffe88c'}),
    (r'_(isle|lagoon|dojoyard)$', r'^lantern post', {**LAMP, 'ink': '#dc4850 #fc9c88', 'ramp': '#dc4850 #fc9c88'}),
    (r'_ballonlea$', r'^lantern', {**LAMP, 'ink': '#f0b45c #fce89c', 'ramp': '#f0b45c #fce89c'}),
    (r'_(cave|cavewet)$', r'^(mine lantern|lantern on the wall)', {**LAMP, 'ink': '#f09c34 #ffe08c', 'ramp': '#f09c34 #ffe08c'}),
    (r'_(cave|cavewet)$', r'crystal', CRYSTAL),
    (r'_(glimwood|ballonlea)$', r'^lit green', glow('#5cb48a', '#90dca0')),
    (r'_glimwood$', r'^lit blue', glow('#58a4cc', '#94d4f0')),
    (r'_glimwood$', r'^lit red', glow('#b46c60', '#ec9c78')),
    (r'_glimwood$', r'^lit pink', glow('#a078b4', '#d4a4dc')),
    (r'_ballonlea$', r'^lit yellow', glow('#ac9585', '#e8d08c')),
    (r'_spikemuth$', r'^green light', {**LAMP, 'name': 'neon', 'ink': '#548e88 #70c0a0', 'ramp': '#548e88 #70c0a0', 'ms': 201}),
    (r'_spikemuth$', r'^pink light', {**LAMP, 'name': 'neon', 'ink': '#98608c #d078a8', 'ramp': '#98608c #d078a8', 'ms': 201, 'rest': 7}),
    (r'_plant$', r'^cradle, alight', {**SLOW, 'name': 'core', 'do': 'rings', 'ink': '#742444 #b83048 #f05850 #ff9c60 #ffd890 #fff4e4', 'round': (47.5, 38, 26), 'middle': (47.5, 38), 'a': 1.6, 'long': 0, 'ms': 134}),
    (r'_plant$', r'^(great tube|tube on the wall)', {'name': 'tube', 'do': 'pulse', 'ink': '#b83048 #f05850 #ff9c60 #ffd890 #fff4e4', 'ramp': '#b83048 #f05850 #ff9c60 #ffd890 #fff4e4', 'by': '-y', 'long': 26, 'a': 1, 'n': 8, 'ms': 134, 'part': [[4, 6, 28, 64]]}),
    (r'_plant$', r'^L:= ', {**LINE, 'ink': '#b83048 #f05850 #ffd890', 'ramp': '#b83048 #f05850 #ffd890 #fff4e4'}),
    (r'_rosehall$', r'^L:[_-] ', {**LINE, 'ink': '#2c6858 #7ce0b0', 'ramp': '#2c6858 #7ce0b0 #f0fff8'}),
    (r'_roselift$', r'^L:\* ', {**STARS, 'ink': '#f8f8ff #8c9cd4 #3c4c8c'}),
    (r'_summit$', r'^L:S ', {**SLOW, 'name': 'red_sky', 'do': 'swell', 'ink': 'any', 'ax': 2, 'ay': 1}),
    # flags and flowers
    (r'_(pitch.*|mission_.*)$', r'^waving flag', {**FLAG, 'ink': 'any', 'part': [[7, 3, 47, 32]]}),
    (r'_mission_pits$', r'^small flag', {**FLAG, 'ink': '#d85058', 'part': [[7, 0, 16, 11]], 'long': 11}),
    (r'_meetup$', r'^(red|yellow) flag', {**FLAG, 'ink': 'any !#86c494 !#a8d8a8 !#58a578', 'part': [[4, 5, 16, 36]], 'side': False, 'hold': 'top', 'long': 30}),
    (r'_(isle|dojoyard|focuswood|lagoon|seas)$', r'^L:V ', {**FLOWERS, 'ink': '#fc9c88 #dc4850'}),
    (r'_marsh$', r'^L:V ', {**FLOWERS, 'ink': '#f4923c #b84c28'}),
    (r'_(lakeland|lakeseat|bridgefield|riverbank)$', r'^L:[VY] ', {**FLOWERS, 'ink': 'violet red gold #dcc8f0'}),
    (r'(?<!_lakewall)$', r'^reeds', REEDS),
]
STILL = [
    (r'.', r'^L:p sea', "the sea is the game's own, and moves by itself"),
    (r'.', r'^L:j water', "the game's own deep water, which moves by itself, over a light that stands"),
    (r'.', r'(root|boulder( 2)?|rocks|slab|stone|beam|viaduct) (in|over) (the )?(water|river|lake|pond)', 'wood and stone; the water beside it moves'),
    (r'_dojoyard$', r'^river start', "the game's own water goes in under the arch"),
    (r'_lakewall$', r'^reeds', 'they stand on tiles of the open lake, which would sway with them'),
    (r'_riverbank$', r'^block 96', 'the stone foot of the railway bridge, the river beside it moves'),
    (r'_tables$', r'^window on the sea', 'the sea far off, behind the glass'),
    (r'_mill_terrace$', r'^fire station', 'a house, the fire is only in its name'),
    (r'_ice(cave|spring)$', r'^frozen fall', 'it is ice'),
    (r'_ballimere$', r'^L:B ', 'a white cliff, the lake at its foot moves'),
    (r'_ballimere$', r'^(broken wall|leaning slab) in water', 'stone; the lake round it moves'),
    (r'.', r'^L:[pkK] .*(planks|causeway).*', 'wood or stone over the water'),
    (r'_pillarhall$', r'^L:g ', 'stones on the bank'),
    (r'_lakeland$', r'^L:b ', 'the sand of the shore; the edge of the lake beside it moves'),
    (r'_altar_glade$', r'^L:i ', 'sun on the lawn, no water'),
    (r'_lakewood$', r'pool of light', 'sun on the floor of the wood, no water'),
    (r'_mission_cups$', r'^glove on a spring', 'a steel spring, no water'),
]
