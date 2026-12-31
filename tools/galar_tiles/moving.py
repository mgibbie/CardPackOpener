"""What moves in Galar, for tools/mapkit/moving.py (its head explains the words): plain data, no imports."""
SLOW = {'n': 8, 'ms': 268}      # the pace of Emerald's water
POOL = {**SLOW, 'name': 'pool', 'do': 'swell glint', 'ink': 'blue white', 'body': 'auto', 'ax': 1.2, 'wink': True, 'at': [(2, 3), (12, 9)]}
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


def beam(low, mid, high, **more):          # the light that stands in a den: light climbs in it, the ends lick
    return {'name': 'den_light', 'do': 'sway pulse', 'ink': f'{low} {mid} {high}', 'sway.a': 1, 'lift': 1, 'long': 24, 'pulse.long': 20,
            'pulse.a': 1, 'by': '-y', 'shape': 'run', 'ramp': f'{low} {mid} {high}', 'n': 8, 'ms': 134, **more}


def glow(*ramp, **more):                  # a mushroom and the light on the ground round it
    return {'name': 'glow', 'do': 'pulse', 'ink': ' '.join(ramp), 'ramp': ' '.join(ramp), 'a': 1, 'shape': 'up', 'n': 5, 'ms': 268, 'rest': 5, **more}


MOVES = [
    # water out of doors
    (r'_viaduct$', r'^L:Y ', {**SLOW, 'name': 'river', 'do': 'glint', 'ink': '#c8e4f4', 'lap': '#e0eef0', 'at': [(4, 5)]}),
    (r'_mission_pipes$', r'^L:~ ', {**POOL, 'name': 'gutter', 'wink': False}),
    (r'_lakeland$', r'^L:~ ', {**SLOW, 'name': 'lake_shore', 'do': 'swell', 'ink': '#5c9cc4 #86c0dc #d2ecf4 #ffffff', 'ax': 1, 'ay': .8, 'share': True}),
    (r'_marsh$', r'^L:o ', pool('#90d0d4', name='marsh_pool')),
    (r'_focuswood$', r'^L:o ', pool('#94ccc0', name='wood_pool', at=[(3, 13)])),
    (r'.', r'^L:p (still water|water between)', POOL),
    (r'_outskirts$', r'^beck falls', {**FALL, 'part': [[0, 11, 32, 48]], 'also': [
        {'do': 'swell', 'ink': 'blue white', 'ax': 0, 'ay': .8, 'part': [[0, 0, 32, 11]]},
        {'do': 'swell', 'ink': 'blue white', 'ax': 0, 'ay': 1.4, 'part': [[0, 48, 32, 64]]}]}),
    (r'_lakewall$', r'^weir$', {**FALL, 'part': [[0, 6, 64, 21]], 'also': [{'do': 'swell', 'ink': 'blue white', 'ax': 0, 'ay': 1.3, 'part': [[0, 21, 64, 32]]}]}),
    (r'_(riverbank|grottored)$', r'^(rapids|L:f )', {**SLOW, 'name': 'rapids', 'do': 'swell', 'ink': '#ffffff #d2ecf4 #86c0dc #5c9cc4 #50a4d8 #a4e0fc #d8f4ff', 'ax': 1.6, 'ay': .8, 'ms': 134}),
    (r'_ballimere$', r'^river mouth', {**SLOW, 'name': 'river_mouth', 'do': 'swell', 'ink': '#5c9cc4 #86c0dc #66c8b4 #9ce4d0', 'ax': 1.4}),
    (r'_mill_terrace$', r'^fountain', {**SLOW, 'name': 'fountain', 'do': 'rings', 'ink': '#8cc0de #cceaf4', 'a': 1, 'long': 12, 'middle': (31.5, 38), 'flat': 1.8, 'part': [[8, 28, 57, 54]], 'also': [
        {'do': 'roll', 'ink': '#cceaf4 #ffffff', 'part': [[15, 20, 26, 42], [39, 20, 50, 42]], 'runs': True}]}),
    (r'_wyndon$', r'^fountain', {**SLOW, 'name': 'fountain', 'do': 'swell', 'ink': '#8cccec #c4ecf8', 'body': '#8cccec', 'ax': 1.2, 'wink': True, 'part': [[18, 56, 95, 93]]}),
    (r'_circhester$', r'^bath', {**SLOW, 'name': 'bath', 'do': 'sway', 'ink': '#ffffff #ecf6fa', 'a': 1.6, 'long': 26, 'part': [[38, 36, 68, 86], [70, 54, 100, 101], [100, 30, 132, 78]]}),
    # water in caves
    (r'_cavewet$', r'^L:u ', {**SLOW, 'name': 'deep_water', 'do': 'swell', 'ink': '#1c5478 #183c64', 'ax': 1.2, 'share': True}),
    (r'_(grotto|grottored|pillarhall)$', r'^L:u ', {**SLOW, 'name': 'cave_water', 'do': 'swell', 'ink': '#50a4d8 #3c88c0', 'ax': 1.2, 'share': True}),
    (r'_(cavewet|grotto|grottored)$', r'^L:U ', {**SLOW, 'name': 'light_in_water', 'do': 'swell', 'ink': 'blue white', 'ax': 1.4, 'ay': .8, 'share': True}),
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
    (r'_homes$', r'^stove', {**FIRE, 'ink': '#ffe880 #ff9038 #d8543c', 'part': [[9, 22, 23, 35]], 'a': 1, 'lift': 0}),
    (r'_homes$', r'^healing stove', {**FIRE, 'part': [[24, 20, 41, 36]]}),
    (r'_snowhalt$', r'^iron stove', {**FIRE, 'ink': 'fire !#8c5c44', 'part': [[17, 46, 31, 59]], 'a': 1, 'lift': 0}),
    (r'_study$', r'^stove', {**FIRE, 'ink': '#ee6262 #eeac39 #ffe673', 'part': [[8, 45, 25, 54]], 'a': 1, 'lift': 0}),
    (r'_inns$', r'^great stove', {**FIRE, 'part': [[23, 28, 40, 49]]}),
    (r'_dojorooms$', r'^great pot', {**FIRE, 'ink': '#a43c38 #e46c4c #f09c3c #fcd860', 'part': [[12, 64, 84, 81]]}),
    (r'_vault$', r'^torch', {**FIRE, 'ink': '#dc5458 #e0a840 #fce078 #fffcf0', 'part': [[2, 0, 14, 15]]}),
    (r'_(mission_grass|pitch_motostoke)$', r'^(great )?brazier', {**FIRE, 'ink': '#c83c30 #f06830 #f8a838 #fce860 #fffce0', 'part': [[0, 0, 48, 33]], 'a': 1.8, 'long': 18}),
    (r'_dojotowers$', r'^tall candle', {**CANDLE, 'part': [[5, 2, 11, 8]]}),
    (r'_dojotowers$', r'^bench of candles, burnt', {**CANDLE, 'part': [[0, 6, 48, 18]], 'ink': '#e0a83c #f8e078'}),
    (r'_dojotowers$', r'^bench of candles', {**CANDLE, 'part': [[0, 4, 48, 17]], 'ink': '#e0a83c #f8e078'}),
    # dens
    (r'.', r'^den red', beam('#e8445c', '#ff9c94', '#fff0e4')),
    (r'.', r'^den purple', beam('#a04ce0', '#dca0fc', '#fcecff')),
    (r'_lairden$', r'^great den', beam('#f868b8', '#ffa8dc #ffe0f4', '#ffffff', **{'pulse.long': 40, 'long': 40})),
    (r'_lair$', r'^gate to the den', {**LINE, 'ink': '#f868b8 #ffa8dc #ffe0f4 #a02c78 #c83090', 'by': '-y', 'long': 40}),
    # lights
    (r'_(circhester|wyndon.*|mill_.*|motostoke|hammer.*|hulbury|wedgehurst|outskirts|icebay|whitehill|rosetower)$', r'^street lamp', {**LAMP, 'ink': '#e2ae42 #ffe88c', 'ramp': '#e2ae42 #ffe88c #ffffff'}),
    (r'_(isle|lagoon|dojoyard)$', r'^lantern post', {**LAMP, 'ink': '#dc4850 #fc9c88', 'ramp': '#dc4850 #fc9c88 #fffae8'}),
    (r'_ballonlea$', r'^lantern', {**LAMP, 'ink': '#f0b45c #fce89c', 'ramp': '#f0b45c #fce89c #fcf8fc'}),
    (r'_(cave|cavewet)$', r'^(mine lantern|lantern on the wall)', {**LAMP, 'ink': '#f09c34 #ffe08c', 'ramp': '#f09c34 #ffe08c #ffffff'}),
    (r'_(cave|cavewet)$', r'crystal', CRYSTAL),
    (r'_(glimwood|ballonlea)$', r'^lit green', [glow('#5cb48a', '#90dca0', '#98ec98', rest=5), glow('#48c088', '#98ec98', '#e4fcb8')]),
    (r'_glimwood$', r'^lit blue', [glow('#58a4cc', '#94d4f0', ms=335, rest=4), glow('#4ca8e8', '#88e0fc', '#dcfcfc', ms=335, rest=4)]),
    (r'_glimwood$', r'^lit red', [glow('#b46c60', '#ec9c78', ms=201, rest=8), glow('#e0585c', '#fc9c7c', '#fce0a0', ms=201, rest=8)]),
    (r'_glimwood$', r'^lit pink', [glow('#a078b4', '#d4a4dc', rest=7), glow('#e070c0', '#fcace0', '#fce4f4', rest=7)]),
    (r'_ballonlea$', r'^lit yellow', [glow('#ac9585', '#e8d08c', rest=7), glow('#f0b44c', '#fce484', '#fcfcd0', rest=7)]),
    (r'_spikemuth$', r'^green light', glow('#548e88', '#70c0a0', name='neon', n=6, ms=201, rest=3)),
    (r'_spikemuth$', r'^pink light', glow('#98608c', '#d078a8', name='neon', n=6, ms=201, rest=7)),
    (r'_plant$', r'^cradle, alight', {**SLOW, 'name': 'core', 'do': 'rings', 'ink': '#742444 #b83048 #f05850 #ff9c60 #ffd890 #fff4e4', 'round': (47.5, 38, 26), 'middle': (47.5, 38), 'a': 1.6, 'long': 0, 'ms': 134}),
    (r'_plant$', r'^(great tube|tube on the wall)', {'name': 'tube', 'do': 'pulse', 'ink': '#b83048 #f05850 #ff9c60 #ffd890 #fff4e4', 'ramp': '#b83048 #f05850 #ff9c60 #ffd890 #fff4e4', 'by': '-y', 'long': 26, 'a': 1, 'n': 8, 'ms': 134, 'part': [[4, 6, 28, 64]]}),
    (r'_plant$', r'^L:= ', {**LINE, 'ink': '#b83048 #f05850 #ffd890', 'ramp': '#b83048 #f05850 #ffd890 #fff4e4'}),
    (r'_rosehall$', r'^L:_ ', {**LINE, 'ink': '#2c6858 #7ce0b0', 'ramp': '#2c6858 #7ce0b0 #f0fff8'}),
    (r'_roselift$', r'^L:\* ', {**STARS, 'ink': '#f8f8ff #8c9cd4 #3c4c8c'}),
    (r'_summit$', r'^L:S ', {**SLOW, 'name': 'red_sky', 'do': 'swell', 'ink': 'any', 'ax': 2, 'ay': 1}),
    # flags and flowers
    (r'_(pitch.*|mission_.*)$', r'^waving flag', {**FLAG, 'ink': 'any', 'part': [[7, 3, 47, 32]]}),
    (r'_mission_pits$', r'^small flag', {**FLAG, 'ink': '#d85058', 'part': [[7, 0, 16, 11]], 'long': 11}),
    (r'_meetup$', r'^(red|yellow) flag', {**FLAG, 'ink': 'any !#86c494 !#a8d8a8 !#58a578', 'part': [[4, 5, 16, 36]], 'side': False, 'hold': 'top', 'long': 30}),
    (r'_(isle|dojoyard|focuswood|lagoon|seas)$', r'^L:V ', {**FLOWERS, 'ink': '#fc9c88 #dc4850'}),
    (r'_marsh$', r'^L:V ', {**FLOWERS, 'ink': '#f4923c #b84c28'}),
    (r'_(lakeland|lakeseat|bridgefield|riverbank)$', r'^L:[VY] ', {**FLOWERS, 'ink': 'violet red gold #dcc8f0'}),
    (r'.', r'^reeds', REEDS),
]
STILL = [
    (r'_mill_terrace$', r'^fire station', 'a house, the fire is only in its name'),
    (r'_ice(cave|spring)$', r'^frozen fall', 'it is ice'),
    (r'_ballimere$', r'^L:B ', 'a white cliff, the lake at its foot moves'),
    (r'_ballimere$', r'^(broken wall|leaning slab) in water', 'stone; the lake round it moves'),
    (r'.', r'^L:[pk] .*(planks|causeway).*', 'wood or stone over the water'),
    (r'_pillarhall$', r'^L:g ', 'stones on the bank'),
    (r'_lakeland$', r'^L:b ', 'sand'),
    (r'_altar_glade$', r'^L:i ', 'sun on the lawn, no water'),
    (r'_lakewood$', r'pool of light', 'sun on the floor of the wood, no water'),
    (r'_mission_cups$', r'^glove on a spring', 'a steel spring, no water'),
]
