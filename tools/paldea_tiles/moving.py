"""What moves in Paldea, for tools/mapkit/moving.py (its head explains the words): plain data, no imports.

Forty lands have forty ramps on the same drawings, so the inks are named by word (blue, white, fire ..) and not by colour."""
# The pace of Emerald's water, to the thousandth (16 turns of its timer): at a round 268 ours would fall behind the river beside it.
SLOW = {'n': 8, 'ms': 267.872}
FIRE = {'name': 'fire', 'do': 'sway', 'ink': 'fire glow !dark', 'a': 1.2, 'lift': 1, 'long': 9, 'n': 6, 'ms': 134}
LAMP = {'name': 'lamp', 'do': 'swell', 'ink': 'glow', 'ax': 0, 'ay': .9, 'long': 999, 'n': 6, 'ms': 268, 'rest': 2}
# (a banner hangs close to its pole: swung aside it would thicken the pole, so its hem lifts)
CLOTH = {'name': 'banner', 'do': 'sway', 'hold': 'top', 'a': 0, 'lift': .8, 'long': 999, 'n': 6, 'ms': 335}
FLOWERS = {'name': 'flowers', 'do': 'sway', 'ink': 'any !green', 'a': 1, 'hold': 'none', 'long': 999, 'n': 4, 'ms': 402}
REEDS = {'name': 'reeds', 'do': 'sway', 'ink': 'green gold red fire dark', 'a': 1.2, 'long': 200, 'together': True, 'n': 6, 'ms': 335}
STEAM = {'name': 'steam', 'do': 'sway', 'hold': 'bottom', 'ink': 'white pale', 'a': 1.2, 'long': 24, 'n': 8, 'ms': 268}
CRYSTAL = {'name': 'crystal', 'do': 'pulse', 'a': 1, 'by': 'xy', 'long': 48, 'shape': 'run', 'n': 8, 'ms': 201, 'rest': 8}
VIOLET, SPARK = '#7c58cc #b88cf4 #ecc8fc #ffffff', '#3c84e0 #78c8fc #d0f4ff #ffffff'
WET = 'blue white'


def falls(wide, high, top, foot):        # a fall runs between its lip and the foam at its foot; the stone at its sides stays
    return {'name': 'fall', 'do': 'roll', 'ink': WET, 'n': 8, 'ms': SLOW['ms'] / 2, 'tex': top, 'part': [[0, top, wide, foot]], 'also': [
        {'do': 'swell', 'ink': WET, 'ax': 0, 'ay': .8, 'part': [[0, 0, wide, top]]},
        {'do': 'swell', 'ink': WET, 'ax': 0, 'ay': 1.4, 'part': [[0, foot, wide, high]]}]}


def crystal(ramp, **more):               # a gleam goes over the faces, then it rests
    return {**CRYSTAL, 'ink': ramp, 'ramp': ramp, **more}


def water(name, **more):
    return {**SLOW, 'name': name, 'do': 'swell', 'ink': WET, 'ax': 1.2, **more}


MOVES = [
    # falls and fountains
    (r'_paldea_', r'^high waterfall', falls(32, 64, 8, 52)),
    (r'_paldea_(valley|cascarrafa)$', r'^waterfall', falls(32, 48, 8, 36)),
    (r'_paldea_coldhead$', r'^low waterfall', falls(32, 32, 8, 20)),
    (r'_paldea_(cascarrafa|mesagoza)$', r'^fountain', water('fountain', ay=.8)),
    # the sea behind a window
    (r'_paldea_in_blueberry$', r'^round window to the sea', {**SLOW, 'name': 'sea_outside', 'do': 'swell', 'ink': '#3c84e0 #58a8e8 blue', 'ax': 1, 'ay': .6, 'part': [[5, 4, 27, 24]]}),
    # fire and steam
    (r'_paldea_torchlit$', r'^torch', {**FIRE, 'part': [[3, 1, 13, 15]]}),
    (r'_paldea_(schedar|caph)$', r'^fire barrel', {**FIRE, 'part': [[1, 0, 15, 15]]}),
    (r'_paldea_in_kita$', r'^hearth', {**FIRE, 'part': [[8, 8, 24, 24]]}),
    (r'_paldea_highpass$', r'^steam', STEAM),
    (r'_paldea_whitepass$', r'^steam vent', {**STEAM, 'part': [[0, 0, 16, 22]]}),
    # lamps
    (r'_paldea_', r'^(lamp|gate post)$', {**LAMP, 'part': [[0, 0, 16, 14]]}),
    (r'_paldea_(kitacave|kitahall|mossui|revelers)$', r'^paper lantern', {'name': 'lantern', 'do': 'sway', 'hold': 'top', 'ink': 'red white gold fire', 'a': 1, 'long': 999, 'n': 6, 'ms': 335, 'part': [[6, 6, 16, 26]]}),
    # cloth
    (r'_paldea_', r'^(red|blue) banner', {**CLOTH, 'ink': 'red blue white gold', 'part': [[3, 8, 14, 40]]}),
    # crystals
    (r'_paldea_(zerorim|zerotop|zerolow|zerocave|zerodeep|zerohall|in_zero|whitepass|teraplaza|coldhead)$', r'^(small crystals|crystals)( on .*)?$', crystal(VIOLET)),
    # (a tall one repeats its tiles downward: a gleam aslant would break into teeth, so it goes across)
    (r'_paldea_(zerolow|zerocave|zerodeep)$', r'^(great crystals|crystal tree)', crystal(VIOLET, by='x')),
    (r'_paldea_chargestone$', r'^(small crystals|crystals)( on .*)?$', crystal(SPARK, rest=4)),
    (r'_paldea_chargestone$', r'^great crystals', crystal(SPARK, rest=4, by='x')),
    (r'_paldea_teraplaza$', r'^TERA CORE', {'name': 'sparks', 'do': 'twinkle', 'ink': 'blue', 'spot': 80, 'n': 8, 'ms': 268}),   # its halves are one drawing, mirrored: only the sparks in it live
    # green things in the wind
    (r'_paldea_', r'^L:f ', FLOWERS),
    (r'_paldea_', r'^(more )?reeds', REEDS),
]
STILL = [
    (r'_paldea_westsea$', r'^sea stack', "stone; the water round its foot is the game's own and moves by itself"),
    (r'_paldea_', r'^L:p ', "the banks of a river, a lake or a pool; the water between them is the game's own and moves by itself"),
    (r'_paldea_', r'^rock in the (sea|lake|river|pool)', "stone; the water round it is the game's own and moves by itself"),
    (r'_paldea_(in_homes|in_villa)$', r'^window to the sea', 'the sea far off behind glass: too small to be seen moving'),
    (r'_paldea_(in_homes|in_villa)$', r'^picture of the sea', 'a picture on the wall'),
    (r'_paldea_(onimount|kitacave)$', r'^cold hearth', 'its fire went out long ago'),
    (r'_paldea_torchlit$', r'^light of a torch', 'its light lies on the floor; the flame itself moves'),
]
