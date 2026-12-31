"""What moves in Kalos, for tools/mapkit/moving.py (its head explains the words): plain data, no imports."""
SLOW = {'n': 8, 'ms': 268}      # the pace of Emerald's water
RIVER = {**SLOW, 'name': 'river', 'do': 'swell glint', 'ink': 'blue white', 'body': '#73bdf6', 'ax': 1.2, 'wink': True, 'lap': '#dee6ee', 'at': [(2, 3), (12, 9)]}
FOUNTAIN = {**RIVER, 'name': 'fountain', 'lap': None, 'also': [
    {'do': 'drift', 'ink': 'white', 'part': [[18, 34, 20, 46], [44, 34, 46, 46]], 'over': 'blue', 'long': 4},
    {'do': 'roll', 'ink': '#ffffff #73bdf6', 'part': [[30, 19, 32, 30]], 'runs': True}]}
FALL = {'name': 'fall', 'do': 'roll', 'ink': 'blue white', 'n': 8, 'ms': 134}
FIRE = {'name': 'fire', 'do': 'sway', 'ink': 'fire white', 'a': 1.3, 'lift': 1, 'long': 9, 'n': 6, 'ms': 134}
CANDLE = {'name': 'candle', 'do': 'sway', 'ink': 'glow white', 'a': .8, 'lift': .7, 'long': 7, 'n': 6, 'ms': 201}
LAMP = {'name': 'lamp', 'do': 'pulse', 'ink': 'gold', 'a': 1, 'shape': 'up', 'n': 6, 'ms': 268, 'rest': 4}
FLOWERS = {'name': 'flowers', 'do': 'sway', 'ink': 'red gold violet pale', 'a': 1, 'hold': 'none', 'together': True, 'long': 32, 'n': 4, 'ms': 402}
REEDS = {**SLOW, 'name': 'reeds', 'do': 'sway', 'ink': 'green red fire dark', 'a': 1.2, 'long': 60, 'n': 6, 'ms': 335}
CRYSTAL = {'name': 'crystal', 'do': 'pulse', 'a': 1, 'by': 'xy', 'long': 48, 'shape': 'run', 'n': 8, 'ms': 201, 'rest': 8}
KEYS = {'do': 'twinkle', 'most': 9}
BELT = {'name': 'belt', 'do': 'drift', 'over': 'dark', 'n': 8, 'ms': 134}
STARS = {'name': 'stars', 'do': 'twinkle', 'ink': 'any !dark', 'n': 10, 'ms': 268}
BUBBLES = {'name': 'tube', 'do': 'drift', 'way': 'up', 'ink': 'white pale', 'most': 8, 'over': 'any', 'n': 9, 'ms': 268}


def way(m, w, **more):
    return {**m, 'way': w, **more}


def water(name, body='auto', **more):
    return {**SLOW, 'name': name, 'do': 'swell', 'ink': 'blue white', 'body': body, 'ax': 1.2, 'wink': True, **more}


MOVES = [
    # out of doors
    (r'_(town|castle|hills|landmarks|lumiose|palace)$', r'^L:c ', RIVER),
    (r'_(town|city|palace)$', r'^fountain', FOUNTAIN),
    (r'_town$', r'^water trough', water('trough', '#73bdf6 #ffffff', ax=1)),
    (r'_(town|castle|hills|lumiose|landmarks|palace)$', r'^(bridge east|drawbridge deck|viaduct|canal mouth)', RIVER),
    (r'_(castle|city|palace|routes|works)$', r'^L:[YRV] ', FLOWERS),
    (r'_wood$', r'^L:R ', FLOWERS),
    (r'_routes$', r'^reeds', REEDS),
    (r'_routes$', r'^high waterfall', {**FALL, 'part': [[0, 12, 64, 57]], 'also': [
        {'do': 'swell', 'ink': 'blue white', 'ax': 0, 'ay': 1, 'part': [[0, 0, 64, 11]]},
        {'do': 'swell', 'ink': 'blue white', 'ax': 0, 'ay': 1.4, 'part': [[0, 58, 64, 80]]}]}),
    (r'_forest$', r'light shaft', {'name': 'light_shaft', 'do': 'twinkle', 'ink': '#f6ffcd #d0e6be', 'spot': 5, 'n': 14, 'ms': 268}),
    # houses with water, fire and light in them
    (r'_aquarium$', r'^L:f ', {**SLOW, 'name': 'light_of_water', 'do': 'swell', 'ink': '#5c86c4 #6e98d0', 'ax': 1.6, 'ay': 1}),
    (r'_aquarium$', r'^L:z ', {**SLOW, 'name': 'sea_bed', 'do': 'swell', 'ink': 'blue !#28508e', 'ax': 1}),
    (r'_aquarium$', r'^L:A ', {**SLOW, 'name': 'tank', 'do': 'glint', 'ink': '#5cace6 #4288d0', 'lap': '#8cd2f2'}),
    (r'_aquarium$', r'^jellyfish', {**SLOW, 'name': 'sea_life', 'do': 'sway', 'ink': 'pale violet', 'part': [[0, 12, 16, 32]], 'a': 1.4, 'long': 14, 'hold': 'top', 'together': True}),
    (r'_aquarium$', r'^seaweed', {**SLOW, 'name': 'sea_life', 'do': 'sway', 'ink': 'green', 'a': 1.4, 'long': 20, 'part': [[0, 0, 16, 28]]}),
    (r'_aquarium$', r'^round tank', {**SLOW, 'name': 'tank', 'do': 'sway', 'ink': '#26386c', 'part': [[10, 27, 20, 46]], 'a': 1, 'long': 16, 'also': [
        {'do': 'drift', 'way': 'up', 'ink': '#8cd2f2 #d4f2fc', 'part': [[20, 17, 26, 38]], 'over': 'blue'}]}),
    (r'_aquarium$', r'^pool of sea stars', water('tank', '#5cace6 #8cd2f2', spot=12)),
    (r'_cafe$', r'wall lamp', LAMP),
    (r'_cafe$', r'candles', {**CANDLE, 'part': [[13, 0, 19, 5]]}),
    (r'_cafe$', r'^river of plates', water('river')),
    (r'_cafe$', r'^window in the rain', {'name': 'rain', 'do': 'drift', 'ink': 'pale !fire', 'part': [[3, 14, 45, 25]], 'over': 'blue', 'n': 6, 'ms': 134}),
    (r'_(court|keep)$', r'^candles', {**CANDLE, 'part': [[0, 0, 16, 7]], 'lift': 0}),
    (r'_court$', r'^fountain below', {**SLOW, 'name': 'fountain', 'do': 'rings', 'ink': '#83bde6 #acdef6 #d5f6ff #ffffff', 'round': [23.5, 23.5, 14.5], 'a': .8, 'long': 24, 'middle': (23.5, 23.5)}),
    (r'_keep$', r'^river window', water('river', part=[[5, 14, 43, 24]])),
    (r'_kitchen$', r'^puddle', water('puddle', ink='any')),
    (r'_rooms$', r'^hearth', {**FIRE, 'part': [[14, 25, 38, 38]]}),
    (r'_rooms$', r'^big television', {'name': 'television', 'do': 'drift', 'way': 'left', 'ink': 'white', 'part': [[4, 12, 29, 22]], 'over': 'blue', 'n': 25, 'ms': 268}),
    (r'_(rooms|powerhouse)$', r'^healing machine', {'name': 'healer', 'do': 'drift', 'way': 'left', 'ink': 'pale', 'part': [[8, 9, 25, 16]], 'over': 'blue', 'n': 17, 'ms': 134}),
    (r'_tower$', r'^torch', {**FIRE, 'part': [[2, 0, 14, 8]]}),
    (r'_tower$', r'^stone lantern', {**LAMP, 'part': [[4, 8, 13, 15]]}),
    (r'_station$', r'^L:[zGO=] ', water('sea_below', '#5c9ce2')),
    (r'_station$', r'^the bay', water('sea_below', '#5c9ce2')),
    (r'_station$', r'^board of departures', {**KEYS, 'name': 'board', 'most': 20, 'part': [[46, 14, 58, 28]], 'ink': '#f0954a #48a8a4', 'n': 8, 'ms': 268}),
    # the caves
    (r'_crystal$', r'^L:L ', {**SLOW, 'name': 'lava', 'do': 'twinkle', 'ink': '#f61818 #f69400'}),
    (r'_crystal$', r'^L:[wq~] ', {**SLOW, 'name': 'cave_water', 'do': 'swell', 'ink': 'blue', 'ax': 1}),
    (r'_crystal$', r'crystal_blue', {**CRYSTAL, 'ink': 'blue !dark'}),
    (r'_crystal$', r'crystal_red', {**CRYSTAL, 'ink': '#b40000 #ffbdc5 #ff416a'}),
    (r'_crystal$', r'blue crystal', {**CRYSTAL, 'ink': 'blue !dark'}),
    (r'_crystal$', r'violet crystal', {**CRYSTAL, 'ink': 'violet !dark'}),
    (r'_crystal$', r'amber crystal', {**CRYSTAL, 'ink': 'glow'}),
    # the arenas
    (r'_gymice$', r'^fire basket', {**FIRE, 'part': [[0, 0, 16, 13]]}),
    (r'_gymice$', r'crystal$', {**CRYSTAL, 'ink': '#d0e8ff #98c0f0 #6088c8', 'more': '#ffffff', 'rest': 8}),
    (r'_gymrink$', r'^ball of mirrors', {'name': 'mirrors', 'do': 'pulse', 'ink': 'pale', 'round': [24, 16, 12], 'by': 'x', 'long': 24, 'a': 1.6, 'n': 12, 'ms': 201, 'also': [
        {'do': 'twinkle', 'ink': 'gold', 'most': 9}]}),
    (r'_gymrink$', r'^loudspeaker', {'name': 'speaker', 'do': 'rings', 'ink': 'any', 'round': [16, 19, 7.5], 'a': 1, 'n': 4, 'ms': 134}),
    (r'_gymrock$', r'^L:u ', {**FALL, 'ink': '#a8e0f0 #70c0e8 #4898d8 #3070b8', 'runs': True}),
    (r'_gymrock$', r'^L:p ', {**RIVER, 'name': 'pool', 'do': 'swell', 'body': '#4898d8', 'lap': '#a8e0f0'}),
    (r'_gymrock$', r'^spring in the rock', {**FALL, 'ink': 'blue', 'runs': True}),
    (r'_gymstars$', r'^L:s ', STARS),
    (r'_gymstars$', r'^door full of night', {**STARS, 'part': [[13, 13, 36, 42]]}),
    (r'_gymstars$', r'^L:l ', {'name': 'light_path', 'do': 'pulse', 'ink': '#60b8f8', 'most': 40, 'a': -1, 'by': 'all', 'shape': 'up', 'more': '#3878d0', 'n': 8, 'ms': 268}),
    (r'_gymstars$', r'^gate of light', {'name': 'gate', 'do': 'pulse', 'ink': 'blue white !dark', 'part': [[2, 2, 46, 41]], 'but': [[13, 17, 35, 41]], 'by': '-y', 'long': 40, 'a': -1, 'shape': 'run', 'n': 8, 'ms': 201}),
    (r'_gymstars$', r'^warp of light', {'name': 'warp', 'do': 'rings', 'ink': 'any', 'round': [7.5, 7.5, 7], 'a': 1.3, 'n': 6, 'ms': 201}),
    (r'_gymstars$', r'^whirl of stars', {'name': 'whirl', 'do': 'pulse', 'ink': 'blue violet !dark', 'by': 'r', 'long': 32, 'shape': 'run', 'n': 10, 'ms': 268}),
    (r'_gymstars$', r'^stars in the shape', {**STARS, 'ink': 'pale #60b8f8'}),
    (r'_gymstars$', r'^falling star', {'name': 'falling_star', 'do': 'pulse', 'ink': 'blue !dark', 'by': 'x', 'long': 48, 'shape': 'run', 'n': 10, 'ms': 134, 'rest': 8}),
    (r'_gymstars$', r'^candle', {**CANDLE, 'part': [[0, 0, 32, 8]]}),
    (r'_gymtree$', r'^lantern', {**LAMP, 'part': [[3, 1, 13, 14]]}),
    # the League
    (r'_(league|hall)$', r'^L:v ', {**SLOW, 'name': 'lava', 'do': 'swell', 'ink': 'fire', 'body': '#f67b29', 'ax': 1.4, 'ay': 1}),
    (r'_(league|hall)$', r'^pit of light', {**SLOW, 'name': 'light', 'do': 'rings', 'ink': 'fire white', 'round': [39.5, 39.5, 25], 'a': 1.8}),
    (r'_(league|hall)$', r'^L:u ', water('water', '#52a4ee', lap='#9cdeff')),
    (r'_(league|hall)$', r'^L:[mn] ', water('water', '#9cdeff', lap='#e6ffff')),
    (r'_(league|hall)$', r'^door of (fire|water)', {**SLOW, 'name': 'door', 'do': 'swell', 'ax': 0, 'ay': 1.5, 'part': [[11, 18, 38, 48]]}),
    (r'_(league|hall)$', r'^statue of fire', {**FIRE, 'ink': 'fire red dark', 'part': [[0, 0, 32, 31]], 'long': 26, 'lift': 0, 'a': 1.4, 'ms': 201}),
    (r'_(league|hall)$', r'^statue of water', {**CRYSTAL, 'name': 'drop', 'ink': 'blue', 'part': [[0, 0, 32, 31]]}),
    (r'_(league|hall)$', r'^firefall', {**FALL, 'name': 'firefall', 'ink': 'fire', 'runs': True, 'part': [[8, 20, 41, 52]], 'also': [
        {'do': 'swell', 'ink': 'fire', 'ax': 0, 'ay': 1, 'part': [[0, 53, 48, 64]]}]}),
    (r'_(league|hall)$', r'^waterfall', {**FALL, 'runs': True, 'part': [[8, 20, 41, 52]], 'also': [
        {'do': 'swell', 'ink': 'blue white', 'ax': 0, 'ay': 1, 'part': [[0, 53, 48, 64]]}]}),
    (r'_(league|hall)$', r'^badge lamp, lit', {**FIRE, 'part': [[0, 0, 16, 16]]}),
    (r'_(league|hall)$', r'^machine that remembers', {'name': 'screen', 'do': 'rings', 'ink': 'blue', 'part': [[17, 8, 62, 31]], 'middle': (39.5, 19.5), 'a': 2, 'long': 32, 'n': 8, 'ms': 268}),
    (r'_lysandre$', r'^L:1 ', way(BELT, 'right', ink='#6ae0ee #2d86a8')),
    (r'_lysandre$', r'^L:2 ', way(BELT, 'left', ink='#6ae0ee #2d86a8')),
    (r'_lysandre$', r'^L:3 ', way(BELT, 'up', ink='#6ae0ee #2d86a8')),
    (r'_lysandre$', r'^L:4 ', way(BELT, 'down', ink='#6ae0ee #2d86a8')),
    (r'_powerhouse$', r'^L:1 ', way(BELT, 'right', ink='#f8d048 #c88c28')),
    (r'_powerhouse$', r'^L:2 ', way(BELT, 'left', ink='#f8d048 #c88c28')),
    (r'_powerhouse$', r'^L:3 ', way(BELT, 'up', ink='#f8d048 #c88c28')),
    (r'_powerhouse$', r'^L:4 ', way(BELT, 'down', ink='#f8d048 #c88c28')),
    (r'_powerhouse$', r'^L:l ', {**SLOW, 'name': 'reactor_light', 'do': 'pulse', 'ink': '#efe2a8 #fffce0', 'a': 1, 'by': 'all', 'shape': 'up', 'ramp': '#efe2a8 #fffce0', 'n': 6, 'rest': 4}),
    (r'_powerhouse$', r'^warning lamp', {'name': 'warning', 'do': 'pulse', 'ink': 'fire red', 'a': 1, 'by': 'x', 'long': 12, 'n': 8, 'ms': 134}),
    (r'_powerhouse$', r'^coil', {'name': 'coil', 'do': 'pulse', 'ink': 'fire', 'a': 1, 'by': '-y', 'long': 30, 'shape': 'run', 'n': 8, 'ms': 134}),
    (r'_prism$', r'^coil', {'name': 'coil', 'do': 'twinkle', 'ink': 'gold', 'part': [[0, 4, 9, 18], [23, 4, 32, 18]], 'n': 6, 'ms': 134, 'also': [
        {'do': 'pulse', 'ink': 'fire', 'a': 1, 'by': '-y', 'long': 30, 'shape': 'run', 'part': [[8, 16, 24, 38]]}]}),
    (r'_powerhouse$', r'^the great core', {'name': 'core', 'do': 'rings', 'ink': 'fire white', 'round': [63.5, 48, 28], 'middle': (63.5, 47.5), 'a': 2.4, 'n': 8, 'ms': 268, 'also': [
        {'do': 'pulse', 'ink': 'fire white', 'a': -1, 'by': 'y', 'long': 64, 'shape': 'run', 'part': [[0, 78, 128, 132], [0, 14, 33, 78], [96, 14, 128, 78]]}]}),
    (r'_powerhouse$', r'^machine that makes balls', {**KEYS, 'name': 'machine', 'most': 16, 'ink': 'fire red green', 'part': [[45, 21, 65, 29]], 'n': 8, 'ms': 268}),
    (r'_prism$', r'^great screen, (?!dark)', {'name': 'screen', 'do': 'rings', 'ink': 'blue !dark', 'part': [[7, 3, 105, 43]], 'a': 2, 'n': 8, 'ms': 268}),
    (r'_prism$', r'^L:l ', {'name': 'yellow_line', 'do': 'pulse', 'ink': '#fff0a0', 'more': '#f0b838', 'a': -1, 'by': 'xy', 'long': 16, 'shape': 'run', 'n': 8, 'ms': 201}),
    (r'_lysandre$', r'^L:p ', {**SLOW, 'name': 'pipe_light', 'do': 'pulse', 'ink': '#f69a42', 'more': '#9a2a3a #d25a3a', 'a': -1, 'by': 'all', 'shape': 'up', 'n': 6}),
    (r'_lysandre$', r'^(green|red) warp disc', {'name': 'disc', 'do': 'pulse', 'ink': 'green blue red fire', 'by': 'xy', 'long': 12, 'n': 6, 'ms': 201}),
    (r'_lysandre$', r'^root and the sleeper', {**SLOW, 'name': 'sleeper', 'do': 'pulse', 'ink': 'fire blue', 'part': [[34, 32, 62, 84]], 'a': 1, 'by': '-y', 'long': 52, 'shape': 'run', 'n': 9, 'ms': 268, 'rest': 5}),
    (r'_(lysandre|laboratory)$', r'^tube of', {**BUBBLES, 'part': [[13, 10, 23, 36]]}),
    (r'_(lysandre|laboratory)$', r'^screens over a desk', {'name': 'screen', 'do': 'drift', 'way': 'left', 'ink': '#73c56a', 'part': [[6, 9, 26, 19]], 'over': 'blue', 'n': 20, 'ms': 134, 'also': [
        {**KEYS, 'part': [[3, 27, 40, 31]], 'ink': 'red fire green blue'}]}),
    (r'_office$', r'^table of screens', {**LAMP, 'name': 'screen', 'part': [[2, 33, 46, 39]], 'ink': '#ffe06a', 'ramp': '#dc9c3c #ffe06a', 'a': -1, 'rest': 8}),
    (r'_laboratory$', r'^waking machine', {**BUBBLES, 'name': 'machine', 'most': 4, 'part': [[24, 11, 54, 49]], 'but': [[32, 14, 47, 46]], 'also': [
        {**KEYS, 'most': 40, 'ink': 'fire red green', 'part': [[21, 53, 58, 60], [3, 41, 18, 45], [63, 41, 78, 45]]}]}),
]
STILL = [
    (r'_coast$', r'^sea hotel', 'a house, the sea is only in its name'),
    (r'_island$', r'^sea tower', 'a house, the sea is only in its name'),
    (r'_office$', r'^water cooler', 'a closed bottle'),
    (r'_hall$', r'^dull statue', 'its lord is beaten: the light has gone out of it'),
    (r'_league$', r'^column on fire', 'a stone column in the light of the lava'),
    (r'_haunt$', r'^cold hearth', 'no fire has burned in it for years'),
    (r'_gymweb$', r'^photograph', 'a photograph'),
    (r'_powerhouse$', r'^L:m raised belt', 'its balls lie by chance, red blue yellow, so none could pass from block to block'),
]
