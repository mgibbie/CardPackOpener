"""What moves in Alola, for tools/mapkit/moving.py (its head explains the words): plain data, no imports."""
SLOW = {'n': 8, 'ms': 268}      # the pace of Emerald's water
POOL = {**SLOW, 'name': 'pool', 'do': 'swell glint', 'ink': 'blue white', 'ax': 1.2, 'wink': True, 'at': [(2, 3), (12, 9)]}
FALL = {'name': 'fall', 'do': 'roll', 'ink': 'blue white', 'n': 8, 'ms': 134}
FIRE = {'name': 'fire', 'do': 'sway', 'ink': 'fire white', 'a': 1.3, 'lift': 1, 'long': 9, 'n': 6, 'ms': 134}
STEAM = {'name': 'steam', 'do': 'sway', 'ink': 'pale', 'a': 1.6, 'long': 22, 'n': 8, 'ms': 268}
LAMP = {'name': 'lamp', 'do': 'pulse', 'ink': 'gold', 'more': '#fff8c8', 'a': 1, 'shape': 'up', 'n': 6, 'ms': 268, 'rest': 4}
LINE = {'name': 'line_of_light', 'do': 'pulse', 'a': 1, 'by': 'xy', 'long': 16, 'shape': 'run', 'n': 8, 'ms': 201}
FLAG = {'name': 'flag', 'do': 'sway', 'side': True, 'hold': 'top', 'a': 1.2, 'long': 11, 'n': 6, 'ms': 201}
FLOWERS = {'name': 'flowers', 'do': 'sway', 'ink': 'red gold violet #ffdce8 !#b4a84c !#7c7a2c !#504608 !#e6e07a !#c0bc72 !#413931 !#96984a !#dcd8a0', 'a': 1, 'hold': 'none', 'together': True, 'long': 32, 'n': 4, 'ms': 402}
REEDS = {'name': 'reeds', 'do': 'sway', 'ink': 'green red fire dark', 'a': 1.2, 'long': 60, 'n': 6, 'ms': 335}
CRYSTAL = {'name': 'crystal', 'do': 'pulse', 'a': 1, 'by': 'xy', 'long': 48, 'shape': 'run', 'n': 8, 'ms': 201, 'rest': 8}
KEYS = {'name': 'screen', 'do': 'twinkle', 'most': 9, 'n': 8, 'ms': 268}
BELT = {'name': 'belt', 'do': 'drift', 'ink': '#f8d048 #c88c28', 'over': 'dark', 'n': 8, 'ms': 134}
ARROW = {**LINE, 'name': 'arrow', 'ink': '#f85058', 'ramp': '#b42840 #f85058', 'a': -1}
STARS = {'name': 'stars', 'do': 'twinkle', 'ink': 'any !dark', 'n': 10, 'ms': 268}
BUBBLES = {'name': 'tube', 'do': 'drift', 'way': 'up', 'ink': 'white pale', 'most': 8, 'over': 'any', 'n': 9, 'ms': 268}
RAIN = {'name': 'rain', 'do': 'drift', 'ink': 'pale', 'over': 'any', 'n': 6, 'ms': 134}
SHELF = {**SLOW, 'name': 'shelf', 'do': 'swell', 'ink': 'blue white', 'ax': 1.2, 'ay': .8, 'lap': '#a2dcf2', 'share': True}
BALLS = {**LAMP, 'ink': '#ffffff #fcf4b0 #f4bc4c #e87460', 'ramp': '#e87460 #f4bc4c #fcf4b0 #ffffff'}


def pool(body, lap=None, **more):
    return {**POOL, 'body': body, 'lap': lap, **more}


MOVES = [
    # out of doors: water
    (r'_falls$', r'^L:o ', pool('#40b4b4', '#6cd4c8', spot=60, wink=False, also=[{'do': 'twinkle', 'ink': '#e0fbf4', 'spot': 60}])),
    (r'_falls$', r'^low fall', {**FALL, 'part': [[0, 9, 64, 28]], 'tex': 9, 'also': [
        {'do': 'swell', 'ink': 'blue white', 'ax': 0, 'ay': .8, 'part': [[0, 0, 64, 9]]},
        {'do': 'swell', 'ink': 'blue white', 'ax': 0, 'ay': 1.4, 'part': [[0, 29, 64, 48]]}]}),
    (r'_falls$', r'^tall fall', {**FALL, 'part': [[0, 9, 80, 92]], 'tex': 9, 'also': [
        {'do': 'swell', 'ink': 'blue white', 'ax': 0, 'ay': .8, 'part': [[0, 0, 80, 9]]},
        {'do': 'swell', 'ink': 'blue white', 'ax': 0, 'ay': 1.4, 'part': [[0, 93, 80, 112]]}]}),
    (r'_falls$', r'^water lil', {**SLOW, 'name': 'pool', 'do': 'swell', 'ink': '#40b4b4 #6cd4c8'}),
    (r'_(falls|cape)$', r'^reeds', REEDS),
    (r'_(heahea_east|resort)$', r'^L:W ', pool('#64d4d8', '#b4f4ec')),
    (r'_hauoli$', r'^swimming pool', pool('#459fe0', '#6cc0ee', part=[[6, 13, 42, 42]])),
    (r'_peak$', r'^L:w ', {**SLOW, 'name': 'sea_below', 'do': 'swell', 'ink': '#459fe0 #6cc0ee #c9f8ee', 'ax': 1}),
    (r'_garden$', r'^L:W ', {**SLOW, 'name': 'pool', 'do': 'glint', 'ink': '#5cb4d0', 'lap': '#9cdce4'}),
    (r'_altar$', r'^L:q ', pool('#50bce4', '#a8ecf8')),
    (r'_altar$', r'^L:L ', pool('#40609c', name='lake', share=True)),
    (r'_altar_night$', r'^L:q ', pool('#6cb8f8', '#c8ecff')),
    (r'_cape$', r'^L:P ', pool('#587c48', ink='green blue')),
    (r'_rain$', r'^L:i ', pool('#5c8ca4', '#90b4c4', name='stream', share=True)),
    (r'_marina', r'^L:w ', {**SLOW, 'name': 'quay_foam', 'do': 'swell', 'ink': '#c9f8ee #a6ece2 #ffffff', 'ax': 1.6}),
    (r'_(shore|strand)', r'^L:v ', {**SLOW, 'name': 'breaker', 'do': 'swell', 'ink': 'blue white', 'ax': .6, 'ay': 1.5}),
    (r'_(ranch|canyon_poni)$', r'^water trough', {**SLOW, 'name': 'trough', 'do': 'drift', 'way': 'right', 'ink': '#bce8f0', 'over': 'blue', 'part': [[4, 6, 27, 9]]}),
    (r'_royal$', r'^flower bed', {**SLOW, 'name': 'fountain', 'do': 'swell', 'ink': 'blue white', 'body': '#60c0e4', 'ax': 1, 'wink': True, 'part': [[30, 34, 66, 54]], 'also': [
        {'do': 'pulse', 'ink': '#b4ecf8', 'ramp': '#60c0e4 #b4ecf8 #f8f4ec', 'by': 'y', 'long': 12, 'a': 1.6, 'part': [[38, 13, 46, 39], [46, 10, 50, 24], [50, 13, 58, 39]]}]}),
    # lava, fire, steam
    (r'_lava', r'^L:L ', {**SLOW, 'name': 'lava', 'do': 'swell', 'ink': 'fire', 'ax': 1.4, 'ay': 1}),
    (r'_lava', r'^L:g ', {**SLOW, 'name': 'lava_cracks', 'do': 'pulse', 'ink': 'fire red', 'by': 'xy', 'long': 16, 'ramp': '#8c2430 #d43c2c #f87030', 'a': 1}),
    (r'_lava', r'^steam vent', {**STEAM, 'part': [[8, 3, 29, 38]], 'also': [
        {'do': 'pulse', 'ink': 'fire red', 'ramp': '#8c2430 #d43c2c', 'shape': 'up', 'part': [[9, 39, 23, 45]]}]}),
    (r'_rust$', r'^steam vent', {**STEAM, 'ink': '#e8e8f0 #c8c8d8 #ffffff', 'part': [[8, 3, 29, 37]]}),
    (r'_rust$', r'^steam tower', {**STEAM, 'part': [[13, 8, 37, 27]]}),
    (r'_isle$', r'^torch', {**FIRE, 'ink': 'fire red white', 'part': [[4, 0, 12, 9]]}),
    (r'_shrine$', r'^fire bowl', {**FIRE, 'ink': 'fire white', 'part': [[3, 0, 14, 13]]}),
    (r'alola_ruin$', r'^fire bowl', {**FIRE, 'part': [[3, 0, 14, 13]]}),
    (r'alola_ruin$', r'^altar, ', {**FIRE, 'part': [[14, 26, 27, 40], [84, 26, 97, 40]]}),
    (r'_jungle$', r'^great cooking pot', {**FIRE, 'ink': 'fire red white', 'part': [[9, 37, 41, 45]], 'a': 1, 'lift': 0, 'long': 7}),
    # flags, lamps, wheels, flowers
    (r'_peak$', r'^flag ', {**FLAG, 'ink': 'any', 'part': [[5, 4, 15, 35]]}),
    (r'_resort$', r'^golf flag', {**FLAG, 'ink': '#f08c98 #3c4668', 'part': [[8, 2, 16, 14]]}),
    (r'_poni$', r'^banner', {**FLAG, 'ink': 'fire red dark #ffc594', 'part': [[5, 5, 16, 25]]}),
    (r'_seafolk$', r'^pennants', {**FLAG, 'side': False, 'ink': '#f49880 #4a90c0 #ffffff', 'part': [[4, 5, 44, 16]], 'a': 1.3, 'long': 12}),
    (r'_memorial$', r'^lamp', {**LAMP, 'part': [[2, 5, 14, 11]], 'ink': '#eee6a4 #decd83 #d5b46a'}),
    (r'_garden$', r'^lantern', {**LAMP, 'part': [[6, 8, 15, 18]], 'ink': '#f0b458', 'ramp': '#d84848 #f0b458', 'a': -.6, 'n': 4, 'ms': 134, 'rest': 12}),
    (r'_garden$', r'^stone lantern', {**LAMP, 'part': [[5, 10, 11, 14]], 'ink': '#d84848', 'ramp': '#d84848 #f0b458'}),
    (r'_konikoni$', r'^string of lanterns', {**FLAG, 'side': False, 'name': 'lanterns', 'ink': 'fire red white #3c2834', 'a': 1, 'long': 40, 'n': 6, 'ms': 335,
                                             'part': [[8, 8, 20, 25], [21, 11, 33, 26], [34, 12, 46, 27], [47, 11, 59, 26], [59, 8, 71, 25]]}),
    (r'_ranch$', r'^wind pump', {'name': 'wind_pump', 'do': 'spin', 'ink': 'any', 'round': (15.5, 15.5, 12.5), 'arms': 4, 'n': 12, 'ms': 134}),
    (r'_(meadow|jungle|poni)', r'^L:[yiza] ', FLOWERS),
    (r'_ultra_forest$', r'^L:[yia] ', {**FLOWERS, 'ink': 'red gold violet #e4dcf0 #ffffff !#d8d490 !#ccd074'}),
    (r'_ultra_forest$', r'^paper flower', {**FLOWERS, 'ink': 'red gold violet #e4dcf0 #ffffff #3c2c48 !#d8d490 !#ccd074', 'hold': 'bottom'}),
    (r'_(homes|garden|isle|konikoni|malie|memorial|ranch)', r'^L:[hf] hibiscus', FLOWERS),
    (r'_altar_night$', r'^(few )?stars', STARS),
    # the caves
    (r'_(cave|ultra_deep)', r'^L:([wq~] |p planks over dark water)', {**SLOW, 'name': 'cave_water', 'do': 'swell', 'ink': 'blue', 'ax': 1}),
    (r'_cave_rain$', r'^L:u ', pool('#409cdc', name='puddle')),
    (r'_(cave|ultra_deep)', r'^L:u ', pool('#70c4f4 #409cdc', name='deep_water', at=[(3, 5)])),
    (r'_cave_rain$', r'^curtain of rain', {**RAIN, 'ink': 'white #c8f0ff #a4e0fc', 'part': [[7, 33, 71, 65]], 'long': 32, 'also': [
        {'do': 'twinkle', 'ink': 'white #c8f0ff', 'part': [[4, 65, 74, 78]]}]}),
    (r'_(cave|ice_cave)$', r'^trial stand', {**KEYS, 'name': 'trial_stand', 'ink': 'glow gold white', 'part': [[3, 0, 10, 14], [21, 0, 29, 14]]}),
    (r'_(cave_gold|cave_rib)$', r'crystal', {**CRYSTAL, 'ink': 'blue white !dark'}),
    (r'_cave_rib$', r'^glints', {**STARS, 'name': 'glints', 'ink': 'blue white'}),
    (r'_cave_sea$', r'^hole to the sea', {**SLOW, 'name': 'sea_outside', 'do': 'swell', 'ink': 'blue white !dark !#1c5490', 'ax': 1.2, 'ay': .6, 'part': [[12, 33, 66, 56]]}),
    (r'_ice_cave$', r'^frozen waterfall', [{**SLOW, 'name': 'light_in_the_ice', 'do': 'rings', 'ink': '#c8f0c8 #fff4b0 #ffffff', 'a': .9, 'long': 0, 'round': (15.5, 18, 12), 'also': [
        {'do': 'rings', 'ink': '#c8f0c8 #fff4b0 #ffffff', 'a': .9, 'long': 0, 'round': c} for c in ((37, 31, 16), (55.5, 17, 10), (24, 45, 10))]}]),
    (r'_tunnel$', r'^lamp', LAMP),
    # the other worlds
    (r'_ultra_deep$', r'^L:d ', {**STARS, 'name': 'dust', 'n': 20}),
    (r'_ultra_deep$', r'^shining tree', {**CRYSTAL, 'name': 'growth', 'ink': '#58d8e0 #a8fcf4', 'ramp': '#58d8e0 #a8fcf4 #ffffff', 'by': 'y', 'long': 64, 'n': 10, 'rest': 4}),
    (r'_ultra_deep$', r'^(great )?pale growth', {**SLOW, 'name': 'growth', 'do': 'pulse', 'ink': '#a8fcf4', 'ramp': '#88b4dc #a8fcf4', 'by': 'x', 'long': 48, 'a': -1, 'shape': 'run', 'rest': 4}),
    (r'_ultra_deep$', r'^small growth', {**SLOW, 'name': 'growth', 'do': 'pulse', 'ink': '#ec9cd0', 'ramp': '#ec9cd0 #fcd8f0', 'shape': 'up', 'rest': 4}),
    (r'_ultra_deep$', r'^waterfall', {**FALL, 'part': [[0, 8, 80, 78]], 'runs': True, 'also': [
        {'do': 'swell', 'ink': 'blue white', 'ax': 0, 'ay': 1.4, 'part': [[0, 79, 80, 96]]}]}),
    (r'_ultra', r'^landing ring', {**LINE, 'name': 'ring', 'ink': 'violet blue !dark', 'long': 48}),
    (r'_ultra', r'^hole back', {'name': 'hole', 'do': 'rings', 'ink': '#4c54d4 #3c88ec #a848d8 #6838bc #58c4fc #a0ecff #dc84fa #dcfcff #ffffff', 'round': (23.5, 26, 22), 'a': 1.6, 'long': 40, 'n': 8, 'ms': 201}),
    (r'_ultra_crater$', r'^gust of wind', {'name': 'gust', 'do': 'sway', 'side': True, 'hold': 'none', 'together': True, 'ink': '#f4fce0 #c0ccb8', 'a': 1.3, 'long': 32, 'n': 8, 'ms': 201}),
    (r'_ultra_plant$', r'^L:l ', {**LINE, 'ink': '#6cdcfc', 'more': '#ffffff #2c84d8', 'a': -1}),
    (r'_ultra_plant$', r'^L:b ', {**LINE, 'name': 'struck_ground', 'ink': '#6cdcfc #2c84d8', 'ramp': '#2c84d8 #6cdcfc #ffffff'}),
    (r'_ultra_plant$', r'^lightning', {'name': 'lightning', 'do': 'pulse', 'ink': 'white #88c8fc #b088e0', 'ramp': '#603c9c #8458c0 #b088e0 #88c8fc #ffffff', 'a': -3, 'shape': 'up', 'n': 6, 'ms': 134, 'rest': 14}),
    (r'_ultra_plant$', r'pylon', {**LAMP, 'ink': '#2c84d8 #6cdcfc #e8a020 #fce860', 'by': 'each'}),
    (r'_megalo$', r'^L:l ', {**LINE, 'ink': '#8c5ce8 #d0a8ff', 'ramp': '#8c5ce8 #d0a8ff #ffffff'}),
    (r'_megalo$', r'^L:r ', {**LINE, 'ink': '#5c98f0', 'ramp': '#5c98f0 #98d0fc'}),
    (r'_megalo$', r'^far city', {**STARS, 'name': 'windows', 'ink': '#5c98f0 #98d0fc #8c5ce8 #d0a8ff', 'most': 4}),
    (r'_megalo$', r'tower', {**CRYSTAL, 'name': 'tower_light', 'ink': '#90dcff #d8f4ff #48a8f8 #f0c8ff #b878f8', 'by': '-y', 'long': 96, 'a': -1, 'n': 12, 'rest': 2}),
    (r'_megalo$', r'^lamp', {**LAMP, 'ink': 'blue !dark'}),
    (r'_megalo$', r'^screen', {**KEYS, 'part': [[3, 3, 29, 21]], 'ink': 'any !dark'}),
    (r'_megalo_hall$', r'^L:W ', {**LINE, 'name': 'wall_light', 'ink': '#90dcff #48a8f8 #2c64d0 #d8f4ff', 'ramp': '#2c64d0 #48a8f8 #90dcff #d8f4ff #ffffff', 'by': 'y', 'n': 8, 'ms': 268}),
    (r'_megalo_hall$', r'^L:l ', {**LINE, 'ink': '#2c64d0 #90dcff', 'ramp': '#2c64d0 #90dcff #ffffff'}),
    (r'_megalo_hall$', r'^(shaft|arch) of light', {**CRYSTAL, 'name': 'light', 'ink': 'blue !dark', 'ramp': '#2c64d0 #48a8f8 #90dcff #d8f4ff #ffffff', 'by': 'y', 'long': 8, 'n': 8, 'rest': 0}),
    (r'_megalo_hall$', r'^heart', {**CRYSTAL, 'name': 'heart', 'ink': '#b8a0e8 #c0d4f4', 'by': 'r', 'long': 48, 'n': 8, 'ms': 268, 'rest': 4}),
    (r'_summit$', r'^disc of light', {**SLOW, 'name': 'light', 'do': 'rings', 'ink': 'blue white', 'round': (55.5, 55.5, 37), 'a': 2.4}),
    (r'_skythrone$', r'^L:v ', {**LINE, 'ink': '#e0a030 #ffe870', 'ramp': '#e0a030 #ffe870 #ffffff'}),
    (r'_skythrone$', r'^lamp of the sun', {**LAMP, 'part': [[1, 2, 15, 15]]}),
    # the old kingdom
    (r'alola_ruin$', r'^L:y ', {**LINE, 'ink': '#f4c430', 'ramp': '#f4c430 #fff08c'}),
    (r'alola_ruin$', r'^L:k ', {**LINE, 'ink': '#f0709c', 'ramp': '#f0709c #ffc4dc'}),
    (r'alola_ruin$', r'^L:r ', {**LINE, 'ink': '#dc4438', 'ramp': '#dc4438 #ff9c80'}),
    (r'alola_ruin$', r'^L:u ', {**LINE, 'ink': '#9868dc', 'ramp': '#9868dc #d8b8fc'}),
    (r'alola_ruin$', r'^L:w ', pool('#5cc0e4', '#a8e4f4', name='channel')),
    (r'alola_ruin$', r'^water down', {**FALL, 'part': [[2, 6, 30, 44]]}),
    # houses of work
    (r'_rocketcastle$', r'^L:1 ', {**ARROW, 'by': 'x'}),
    (r'_rocketcastle$', r'^L:2 ', {**ARROW, 'by': '-x'}),
    (r'_rocketcastle$', r'^L:3 ', {**ARROW, 'by': '-y'}),
    (r'_rocketcastle$', r'^L:4 ', {**ARROW, 'by': 'y'}),
    (r'_rocket(castle|halls)$', r'^L:= ', {**LINE, 'name': 'wall_light', 'ink': 'blue !dark', 'ramp': '#2c68d0 #5cb8f8 #b8ecff #ffffff', 'by': 'x'}),
    (r'_rocket(castle|halls)$', r'^torch', {**FIRE, 'part': [[3, 0, 14, 11]]}),
    (r'_rocketcastle$', r'^tank of red light', {**LINE, 'name': 'tube', 'ink': '#f85058 #b42840', 'ramp': '#b42840 #f85058 #fce488', 'by': '-y', 'long': 40, 'part': [[12, 12, 24, 54]], 'n': 10}),
    (r'_rocketrooms$', r'^lamp of red wax', {**SLOW, 'name': 'wax', 'do': 'sway', 'ink': 'fire', 'part': [[3, 6, 14, 36]], 'a': 1, 'lift': 1, 'long': 16, 'hold': 'none'}),
    (r'_recycling$', r'^L:1 ', {**BELT, 'way': 'right'}),
    (r'_recycling$', r'^L:2 ', {**BELT, 'way': 'left'}),
    (r'_recycling$', r'^L:3 ', {**BELT, 'way': 'up'}),
    (r'_recycling$', r'^L:4 ', {**BELT, 'way': 'down'}),
    (r'_turbines$', r'^great wheel', {'name': 'wheel', 'do': 'spin', 'ink': 'any', 'round': (55.5, 47.5, 37.5), 'arms': 4, 'n': 12, 'ms': 134, 'also': [
        {**STEAM, 'part': [[0, 76, 17, 108], [95, 76, 112, 108]]},
        {'do': 'pulse', 'ink': 'fire red', 'part': [[30, 91, 82, 106]], 'by': 'x', 'long': 24}]}),
    (r'_turbines$', r'^vent with steam', {**STEAM, 'ink': 'white #dce8f0', 'part': [[4, 0, 26, 18]], 'n': 6, 'ms': 201, 'also': [
        {'do': 'pulse', 'ink': 'fire red', 'part': [[4, 18, 28, 29]], 'by': 'x', 'long': 24}]}),
    (r'_turbines$', r'^coil', {**LINE, 'name': 'coil', 'ink': 'fire', 'by': '-y', 'long': 30, 'ms': 134}),
    (r'_aether$', r'^L:c ', {**LINE, 'ink': '#6cc4f0', 'ramp': '#6cc4f0 #b8f0fc'}),
    (r'_aether$', r'^L:~ ', pool('#58a8e0', '#b4e4f8', name='dock')),
    (r'_aether$', r'^lift like', {**CRYSTAL, 'ink': '#6cc4f0 #b8f0fc', 'ramp': '#6cc4f0 #b8f0fc #ffffff', 'by': '-y', 'long': 104, 'n': 12}),
    (r'_aether_court$', r'^L:r ', {**LINE, 'ink': '#50bce4', 'ramp': '#50bce4 #a8ecf8'}),
    (r'_castle_court$', r'^L:r ', {**LINE, 'ink': '#e03444', 'ramp': '#e03444 #ff8c70'}),
    (r'_aether_court$', r'^L:V ', {**LINE, 'name': 'sea_below', 'ink': '#2c80c0 #50bce4', 'ramp': '#2c80c0 #50bce4 #a8ecf8', 'by': 'x', 'ms': 268}),
    (r'_castle_court$', r'^L:V ', {**LINE, 'name': 'sea_below', 'ink': '#8c1c34 #e03444', 'ramp': '#8c1c34 #e03444 #ff8c70', 'by': 'x', 'ms': 268}),
    (r'_(aether|castle)_court$', r'^pool of light', {**SLOW, 'name': 'light', 'do': 'rings', 'ink': 'any !dark', 'part': [[37, 30, 107, 76]], 'a': 1.2, 'long': 48, 'flat': 1.4, 'middle': (71.5, 54), 'also': [
        {'do': 'twinkle', 'ink': 'pale white', 'most': 13, 'part': [[16, 28, 37, 60], [48, 30, 56, 37], [87, 30, 95, 37], [107, 28, 128, 60], [36, 65, 46, 86], [98, 65, 108, 86], [56, 74, 88, 86]]}]}),
    (r'_(aether|castle)_court$', r'^light in the floor', {**LAMP, 'ink': 'any !dark', 'part': [[3, 3, 13, 13]]}),
    (r'_aether_court$', r'^ring lamp', {**LAMP, 'ink': '#a8ecf8', 'ramp': '#a8ecf8 #ffffff', 'part': [[3, 3, 13, 14]]}),
    (r'_castle_court$', r'^ring lamp', {**LAMP, 'ink': 'fire red !dark', 'part': [[2, 2, 14, 16]]}),
    (r'_aether_lab$', r'^L:b ', {**LINE, 'ink': '#9cecfc', 'ramp': '#48b0e4 #9cecfc', 'a': -1}),
    (r'_aether_lab$', r'^tank of blue', {**BUBBLES, 'part': [[7, 9, 24, 38]]}),
    (r'_aether_lab$', r'^map of the sky', {**STARS, 'most': 9}),
    (r'_(aether_lab|aether_home)$', r'^(screens over a desk|bench of instruments)', {'name': 'screen', 'do': 'drift', 'way': 'left', 'ink': 'green', 'part': [[6, 9, 26, 20]], 'over': 'dark blue', 'n': 20, 'ms': 134}),
    (r'_dimension_lab$', r'^coil that holds', {'name': 'hole', 'do': 'rings', 'ink': 'violet white pale', 'round': (23.5, 21, 14), 'a': 1.4, 'long': 24, 'n': 8, 'ms': 201}),
    (r'_dimension_lab$', r'^screens with the hole', {**CRYSTAL, 'name': 'screen', 'ink': 'violet !dark', 'by': 'x', 'long': 48, 'rest': 4}),
    (r'_dimension_lab$', r'^ring in the floor', {**LINE, 'name': 'ring', 'ink': 'violet', 'long': 48}),
    # houses with water, light and steam in them
    (r'_glass_park$', r'^L:~ ', pool('#58a8e0', '#c4ecf8', name='pond')),
    (r'_glass_park$', r'^L:W ', {**SLOW, 'name': 'sea_outside', 'do': 'swell', 'ink': '#4a98dc #3c80c4 #b8f0fc', 'ax': 1.4}),
    (r'_glass_park$', r'^water lil', {**SLOW, 'name': 'pond', 'do': 'swell', 'ink': '#58a8e0 #c4ecf8 #7cc8f0'}),
    (r'_glass_park$', r'^spring', {**SLOW, 'name': 'fountain', 'do': 'glint', 'ink': '#6cc4f0', 'lap': '#ffffff', 'part': [[4, 46, 60, 60]], 'also': [
        {'do': 'pulse', 'ink': '#b8f0fc #ffffff', 'ramp': '#b8f0fc #ffffff', 'by': 'y', 'long': 16, 'a': 2,
         'part': [[11, 30, 17, 50], [29, 30, 34, 50], [48, 30, 53, 50], [20, 12, 26, 30], [39, 12, 43, 30], [28, 0, 36, 12]]}]}),
    (r'_mall$', r'^fountain', {**SLOW, 'name': 'fountain', 'do': 'swell', 'ink': 'blue white', 'body': '#5ab2e2', 'ax': 1, 'wink': True, 'part': [[8, 37, 74, 68]], 'also': [
        {'do': 'pulse', 'ink': '#bfeaf6 #ffffff', 'ramp': '#bfeaf6 #ffffff', 'by': 'y', 'long': 12, 'a': 2, 'part': [[17, 28, 23, 52], [57, 28, 63, 52], [37, 3, 43, 26]]},
        {'do': 'twinkle', 'ink': '#bfeaf6', 'most': 4, 'part': [[26, 8, 37, 24], [43, 8, 54, 24]]}]}),
    (r'_laboratory$', r'^L:_ ', {**SLOW, 'name': 'light_of_water', 'do': 'swell', 'ink': '#4f7ca0 #6293b6 #547aa6 #6d9fc0', 'ax': 1.6, 'ay': 1}),
    (r'_laboratory$', r'^fish tank', {**BUBBLES, 'name': 'tank', 'ink': 'white', 'most': 2, 'over': 'blue', 'part': [[4, 6, 76, 34]]}),
    (r'_motel$', r'^wall of water', {**BUBBLES, 'name': 'tank', 'ink': 'white', 'most': 2, 'over': 'blue', 'part': [[5, 13, 76, 32]], 'but': [[56, 11, 68, 20]]}),
    (r'_motel$', r'^cooler', {**FLAG, 'side': False, 'name': 'cooler', 'ink': 'blue red', 'part': [[8, 17, 42, 30]], 'n': 4, 'ms': 134}),
    (r'_(tea_rooms|motel)$', r'^wall open', {**POOL, 'name': 'water_outside', 'body': 'auto'}),
    (r'_tea_rooms$', r'^hearth', {**LAMP, 'name': 'fire', 'ink': '#cc5248', 'ramp': '#603e34 #cc5248', 'a': -1, 'part': [[12, 20, 36, 28]], 'n': 6, 'ms': 201, 'rest': 0}),
    (r'_boats$', r'^counter with two pots', {**STEAM, 'part': [[12, 0, 36, 8], [92, 0, 116, 8]]}),
    (r'_boats$', r'^baskets of steam', {**STEAM, 'part': [[4, 0, 30, 10]]}),
    (r'_(eastern|tea)_rooms$', r'^paper lantern', {**LAMP, 'ink': 'pale', 'ramp': '#ddcea6 #f3e8cb #f6eed8 #fffaea #ffffff'}),
    (r'_(boats|boatyard|paniola_inside)$', r'lantern', LAMP),
    (r'_shadyrooms$', r'^wall of televisions', {**RAIN, 'ink': 'white', 'part': [
        [7, 9, 22, 23], [35, 4, 58, 27], [71, 7, 85, 21], [93, 10, 107, 21], [4, 32, 26, 54], [39, 36, 63, 54], [76, 30, 103, 54]]}),
    (r'_shadyrooms$', r'^violet lamp', {**LAMP, 'ink': '#c078f4', 'ramp': '#9484ac #c078f4', 'a': -.6, 'n': 4, 'ms': 134, 'rest': 14}),
    (r'_shady', r'^window with rain', {**RAIN, 'ink': 'blue !dark', 'part': [[7, 6, 23, 22], [25, 6, 41, 22], [7, 24, 23, 40], [25, 24, 41, 40]]}),
    (r'_parlours$', r'^open kitchen', {**FIRE, 'ink': 'fire red', 'part': [[48, 10, 74, 20]], 'lift': 0}),
    (r'_parlours$', r'^window on the sea', {**SLOW, 'name': 'sea_outside', 'do': 'swell', 'ink': 'blue white !dark', 'part': [[6, 16, 104, 22]]}),
    (r'_harbour_hall$', r'^glass over the water', {**POOL, 'name': 'sea_outside', 'body': 'auto', 'part': [[2, 18, 78, 30]]}),
    (r'_rooms_white$', r'^door to the pool', {**POOL, 'name': 'pool_outside', 'part': [[8, 20, 58, 30]], 'body': 'auto'}),
    (r'_(rooms|rooms_sea)$', r'^stove', {**FIRE, 'part': [[6, 38, 24, 46]], 'a': 1, 'lift': 0, 'long': 7}),
    (r'_rooms_sea$', r'^lamp$', {**CRYSTAL, 'name': 'great_lamp', 'ink': '#ffe673', 'ramp': '#eeac39 #ffe673 #ffffff', 'by': 'r', 'long': 24, 'a': -1, 'part': [[24, 12, 54, 42]], 'n': 8, 'ms': 268, 'rest': 2}),
    (r'_royaldome$', r'^lamp as big', {**CRYSTAL, 'name': 'great_lamp', 'ink': 'glow white', 'by': 'r', 'long': 32, 'a': -1, 'n': 8, 'ms': 268, 'rest': 2}),
    (r'_mansion$', r'great jelly', {**SLOW, 'name': 'jelly', 'do': 'sway', 'ink': 'violet', 'part': [[14, 36, 50, 66]], 'hold': 'top', 'a': 1.5, 'long': 20}),
    (r'_mansion$', r'^case with a jelly', {**SLOW, 'name': 'jelly', 'do': 'sway', 'ink': 'violet', 'part': [[5, 20, 28, 36]], 'hold': 'top', 'a': 1.2, 'long': 14}),
    (r'_shop$', r'^fryer', {**STEAM, 'ink': 'white pale', 'most': 12, 'part': [[8, 17, 24, 25]], 'a': 1, 'long': 8}),
    (r'_battletree$', r'^lights on', {**BALLS, 'part': [[0, 20, 10, 29], [6, 38, 16, 47]]}),
    (r'_battletree$', r'^branch with', {**BALLS, 'part': [[31, 33, 43, 44]]}),
    (r'_kanto_gym$', r'^machine of the gym', {**LAMP, 'ink': '#ffe673', 'ramp': '#b46a39 #eeac39 #ffe673', 'a': -1, 'part': [[0, 0, 48, 6]], 'also': [
        {'do': 'pulse', 'ink': '#eeac39', 'ramp': '#b46a39 #eeac39 #ffe673', 'a': 1, 'by': '-y', 'long': 20, 'shape': 'run', 'part': [[7, 22, 28, 41]]}]}),
    (r'_fourhalls$', r'crystal', {**CRYSTAL, 'ink': '#b4448c #f47cb8 #ffc8e4'}),
    (r'_fourhalls$', r'candles', {**FLAG, 'name': 'candles', 'ink': '#8cd4f8 #e8fcff #4c7cc4', 'a': 1, 'long': 7, 'n': 4, 'ms': 201}),
    (r'_fourhalls$', r'^ring of the wind', {'name': 'wind', 'do': 'rings', 'ink': 'blue white', 'round': (31.5, 34, 20), 'middle': (34, 42), 'a': 1.6, 'n': 8, 'ms': 201, 'long': 40}),
    (r'_(stardome|stargaze)$', r'^L:W ', {**STARS, 'most': 1}),
    (r'_stardome$', r'^open dome', {**STARS, 'most': 12}),
    (r'_stargaze$', r'^blue lamp', {**LAMP, 'ink': '#50bcf0 #b0f4fc'}),
    (r'_stargaze$', r'^column with', {**LINE, 'name': 'lamp', 'ink': '#50bcf0 #b0f4fc', 'ramp': '#50bcf0 #b0f4fc', 'by': 'y', 'long': 48, 'ms': 268}),
    # out of doors: the edge between the deep sea and the shallows
    (r'.', r'^L:~ .*\bsea', SHELF),
]
# their first sets draw Emerald's foam with palette 7, where entries 3 and 4 are brown
FOAM = {'General_SandWaterEdge': {3: 2, 4: 9}}
STILL = [
    (r'.', r'^L:o rock in the open sea', 'the rock; the sea it stands in is Emerald\'s own and moves by itself'),
    (r'_rocketrooms$', r'^mark in the floor, flame', 'a sign painted on the floor'),
    (r'_altar$', r'^lake temple', 'a building, the lake is only in its name'),
    (r'alola_ruin$', r'^L:[E,] ', 'wall and floor, the lake is only in their names'),
    (r'_po$', r'^L:Q ', 'a pool without water'),
    (r'_marina', r'^L:[#q] ', 'stone, the sea is only in its name'),
    (r'_rust$', r'^L:P ', 'a closed pipe, the steam is inside it'),
    (r'_laboratory$', r'^fan', 'the top of it is one half mirrored, blades and all, so it cannot go round'),
    (r'_glass_park$', r'^L:b ', 'rails of glass, the pond is only in its name'),
    (r'_ranch$', r'^water tower', 'a closed barrel'),
    (r'_shop$', r'^surf counter', 'a counter'),
    (r'_parlours$', r'^chair that faces', 'a chair'),
    (r'_(shop|rooms|rooms_white|rooms_sea|center|laboratory)$', r'^sea window', 'a beach far off, its water is two lines of pixels'),
    (r'_lava', r'^cairn on lava', 'stones; the lava round them moves'),
    (r'_cave_sea$', r'^(light from the sea|L:l )', 'daylight on the floor'),
    (r'_recycling$', r'^L:m ', 'its rubbish lies by chance, so none could pass from block to block'),
]
