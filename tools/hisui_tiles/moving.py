"""What moves in Hisui, for tools/mapkit/moving.py (its head explains the words): plain data, no imports.

First JUBILIFE VILLAGE, the OBSIDIAN FIELDLANDS and the sets every land uses (cave, lake, tents), drawn on one computer; then the other
lands, drawn on the other. Two lands share a thing's drawing but not its colours, so a row names its sets. The village's water wheel is turned by moving_wheel.py,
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


def falls(wide, high, top, foot, ink):   # a fall of another size and colour: it runs between its lip and the foam at its foot
    return {**FALL, 'ink': ink, 'tex': top, 'part': [[0, top, wide, foot]], 'also': [
        {'do': 'swell', 'ink': ink, 'ax': 0, 'ay': .8, 'part': [[0, 0, wide, top]]},
        {'do': 'swell', 'ink': ink, 'ax': 0, 'ay': 1.4, 'part': [[0, foot, wide, high]]}]}


def foam(*part, **more):                 # the surf round a rock that stands in the sea of the coast
    return {**SLOW, 'name': 'foam', 'do': 'swell', 'ink': '#ffffff #e4f8f8 #c4f4f0 #34a0bc', 'ax': 1.4, 'ay': .6, 'part': [list(part)], **more}


def water(name, ink, **more):
    return {**SLOW, 'name': name, 'do': 'swell', 'ink': ink, 'ax': 1.2, **more}


VIOLET, ICY = '#c8dcf0 #e4f8f8 #ffffff #80a8d4 #6890c0 #a0c4e0', '#dcf4f8 #ffffff #7cb8d0 #e4f8f8 #5ca0c0 #9cdcf4'
STEAM = {'name': 'steam', 'do': 'sway', 'hold': 'bottom', 'a': 1.2, 'long': 24, 'n': 8, 'ms': 268}
LIGHT = {'name': 'light', 'do': 'pulse', 'shape': 'run', 'a': 1, 'n': 12, 'ms': 201, 'rest': 4}
LAVA = {'name': 'lava', 'do': 'swell', 'ink': '#e05a24 #f48a30 #fcc450', 'share': True, 'ax': 1.2, 'n': 8, 'ms': 402}
EMBERS = {'name': 'embers', 'do': 'pulse', 'by': 'xy', 'long': 32, 'a': 1, 'n': 8, 'ms': 268, 'ink': '#b83424 #f48a30 #fcc450', 'ramp': '#b83424 #f48a30 #fcc450'}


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
    # ---- the other lands ----
    # falls
    (r'_hisui_glacier$', r'^great fall', falls(96, 64, 8, 52, ICY)),
    (r'_hisui_snowlake$', r'^great fall', falls(96, 128, 8, 116, ICY)),
    (r'_hisui_crags$', r'^waterfall, 4 wide', falls(64, 48, 6, 36, VIOLET)),
    (r'_hisui_highlands$', r'^waterfall, 2 wide', falls(32, 48, 6, 36, VIOLET)),
    (r'_hisui_lookout$', r'^waterfall, 2 wide', falls(32, 64, 6, 52, VIOLET)),
    (r'_hisui_(crags|lookout)$', r'^rocks under a fall', {**SLOW, 'name': 'foam', 'do': 'swell', 'ink': VIOLET, 'ax': 0, 'ay': 1.2, 'part': [[0, 0, 64, 12]]}),
    (r'_hisui_snowcrag$', r'^the heart', {**FALL, 'do': 'pulse', 'by': 'y', 'long': 16, 'shape': 'wave', 'a': 1, 'ink': '#dcf4f8 #e4f8f8', 'ramp': '#5ca0c0 #dcf4f8 #e4f8f8 #ffffff', 'part': [[0, 16, 128, 88]], 'also': [
        {'do': 'swell', 'ink': ICY, 'ax': 0, 'ay': 1.4, 'part': [[24, 90, 104, 112]]}]}),
    # the sea, lakes and pools
    (r'_hisui_(beach|deadwood|firespit|lagoon|opensea|shingle)$', r'^L:~ ', {**SLOW, 'name': 'edge_of_the_deep', 'do': 'swell', 'ink': '#34a0bc #44acc2', 'ax': 1, 'ay': .8, 'share': True}),
    (r'_hisui_opensea$', r'^L:u ', water('weed_under_water', '#34a0bc #4cb4c8', share=True)),
    (r'_hisui_opensea$', r'^L:y ', {**SLOW, 'name': 'sea_grass', 'do': 'sway', 'ink': '#246c50 #348c64 #1c5444 #a8dc88', 'a': 1, 'hold': 'none', 'long': 32}),
    (r'_hisui_opensea$', r'^L:O ', water('deep_water', '#1d557b #247894 #235a7d', share=True)),
    (r'_hisui_snowlake$', r'^L:Q ', water('deep_water', '#346999 #4884ac', share=True)),
    (r'_hisui_(arches|beach|cape|deadwood|opensea|shingle)$', r'^reef', foam(0, 16, 48, 32)),
    (r'_hisui_(arches|beach|cape|opensea|shingle)$', r'^little reef', foam(0, 16, 32, 32)),
    (r'_hisui_(arches|beach|cape|opensea|shingle)$', r'^needle', foam(0, 48, 32, 64)),
    (r'_hisui_(arches|beach|cape|opensea|shingle)$', r'^small needle', foam(0, 20, 16, 32)),
    (r'_hisui_(arches|cape)$', r'^foam', foam(0, 0, 32, 16, ink='#ffffff #8ce4dc #34a0bc')),
    (r'_hisui_arches$', r'^great arch', foam(0, 96, 144, 128)),
    (r'_hisui_arches$', r'^farther arch', foam(0, 58, 96, 80)),
    (r'_hisui_opensea$', r'^cave mouth on the water', foam(0, 38, 48, 48)),
    (r'_hisui_(icebowl|pearl)$', r'^L:o ', water('warm_water', '#dcf4f8 #a4dce4', body='#a4dce4')),
    (r'_hisui_lagoon$', r'^L:o ', water('warm_water', '#c4f4f0 #8ce4dc', body='#8ce4dc')),
    (r'_hisui_windbreak$', r'^spring in a ring', water('spring', '#8ce4dc #c4f4f0 #ffffff', part=[[14, 13, 50, 36]])),
    (r'_hisui_highwood$', r'^moon in the pool', water('moon_in_the_water', '#ffffff #e4f8f8 #9cdcec')),
    (r'_hisui_cavern_acuity$', r'^pillar and its picture in the water', water('picture_in_the_water', '#307468 #388474 #54ac98 #286058 #90d8c0 #409484', part=[[0, 66, 32, 112]])),
    (r'_hisui_sea_cave$', r'^light under the water', water('light_under_water', '#54bcd4 #88e8e4 #c4fcec #f8fff0 #4c9cc0', ay=.6)),
    (r'_hisui_sea_cave$', r'^tide pool', water('tide_pool', '#58a8d0 #b0e0f0 #3c84b8', part=[[10, 8, 38, 22]])),
    (r'_hisui_sea_cave$', r'^gap in the wall', water('sea_outside', '#58a8d0 #b0e0f0 #ecfcfc #3c84b8 #ffffff', part=[[8, 10, 72, 26]])),
    (r'_hisui_skyline$', r'^the far sea', {**LIGHT, 'name': 'sun_on_the_sea', 'by': 'y', 'long': 40, 'ink': '#fff8c8 #ffffff #cfe1f5', 'ramp': '#cfe1f5 #ffffff #fff8c8', 'part': [[72, 14, 112, 46]]}),
    (r'_hisui_snowlake$', r'^(more )?floes', {**SLOW, 'name': 'floes', 'do': 'sway', 'ink': '#b8e4f8 #dcf4fc #3c74a8 #68b0dc #ffffff', 'a': 1, 'hold': 'none', 'together': True, 'long': 48}),
    # steam, lava, fire
    (r'_hisui_(icebowl|lagoon|pearl)$', r'^(more )?steam', {**STEAM, 'ink': '#ffffff #d8f4e4'}),
    (r'_hisui_ice_hall$', r'^warm breath', {**STEAM, 'ink': '#ffffff #dce8f4'}),
    (r'_hisui_mirebog$', r'^steam over the mud', {**STEAM, 'ink': '#e0dcd4 #bcb8b0', 'part': [[0, 0, 16, 18]]}),
    (r'_hisui_(firespit|lava_dome|molten)$', r'^L:l ', LAVA),
    (r'_hisui_(firespit|lava_dome|molten)$', r'^lava (fall|out of the wall)', {'name': 'lava_fall', 'do': 'pulse', 'by': 'y', 'long': 16, 'a': 1, 'n': 8, 'ms': 268, 'part': [[0, 7, 32, 32]], 'ink': '#b83424 #e05a24 #f48a30 #fcc450', 'ramp': '#b83424 #e05a24 #f48a30 #fcc450'}),
    (r'_hisui_(firespit|lava_dome|molten)$', r'^(small )?cooled lava', EMBERS),
    (r'_hisui_(celestica|coast|diamond|highlands|lagoon|mirelands|snowfield)$', r'^camp fire', {**FIRE, 'part': [[5, 0, 28, 24]]}),
    (r'_hisui_coast$', r'^pot over a fire', {**FIRE, 'part': [[6, 18, 27, 30]]}),
    (r'_hisui_(ice_hall|ruin_room|snow_temple|portal|grotto)$', r'^burning torch in its light', {**FIRE, 'part': [[34, 12, 47, 26]]}),
    (r'_hisui_(diamond|highheath|grotto|portal|ruin_room)$', r'^(burning )?torch', {**FIRE, 'part': [[3, 0, 13, 10]]}),
    # lamps and lights
    (r'_hisui_(highlands|pearl|retreat|snowfield|snowpoint)$', r'^lamp', lit('#fcc048', '#fff8b8')),
    (r'_hisui_(peak)$', r'^rift in the sky', {**LIGHT, 'name': 'rift', 'by': 'r', 'middle': (24, 40), 'flat': 1.6, 'long': 48, 'ink': '#f8d070 #fff8c8 #ffffff', 'ramp': '#f8d070 #fff8c8 #ffffff'}),
    (r'_hisui_lookout$', r'^the great peak', {**LIGHT, 'name': 'rift', 'by': 'r', 'middle': (22, 88), 'flat': 1.6, 'long': 48, 'ink': '#f8d070 #fff8c8 #ffffff', 'ramp': '#f8d070 #fff8c8 #ffffff', 'part': [[48, 0, 128, 40]]}),
    (r'_hisui_origin$', r'^round plate', {**LIGHT, 'by': 'r', 'middle': (183.5, 183.5), 'long': 200, 'ink': '#70b0ec #9cd4f8', 'ramp': '#70b0ec #9cd4f8 #d0f0fc'}),
    (r'_hisui_origin$', r'^(L:L |foot of the stair)', {**LIGHT, 'by': '-y', 'long': 16, 'shape': 'wave', 'n': 8, 'rest': 0, 'ink': '#70b0ec #9cd4f8 #d0f0fc', 'ramp': '#70b0ec #9cd4f8 #d0f0fc'}),
    (r'_hisui_templeend$', r'^stair of light', {**LIGHT, 'by': '-y', 'long': 96, 'ink': '#80c4e4 #b0e4f4 #dcf8fc', 'ramp': '#80c4e4 #b0e4f4 #dcf8fc #fcffff'}),
    # banners
    (r'_hisui_diamond$', r'^blue banner', {**CLOTH, 'name': 'banner', 'ink': '#4c78b4 #2c4a80 #fffaf0', 'part': [[4, 8, 15, 42]]}),
    (r'_hisui_pearl$', r'^(rose|white) banner', {**CLOTH, 'name': 'banner', 'ink': '#ffffff #f094b4 #c45c88 #fcd4e0 #b4b8d8 #e4e4f4', 'part': [[4, 8, 13, 42]]}),
    # ore and crystals
    (r'_hisui_(ice_cave|sea_cave)$', r'^(lump of ore|crystals in the ground), blue', ore('#2c60b0', '#58b0ec', '#b8ecfc', '#ffffff')),
    (r'_hisui_ice_cave$', r'^(lump of ore|crystals in the ground), red', ore('#9c2c3c', '#ec5844', '#ffb898')),
    (r'_hisui_sea_cave$', r'^(lump of ore|crystals in the ground), gold', ore('#a86c28', '#f0b83c', '#fff0a0')),
    (r'_hisui_ice_cave$', r'^green stone', ore('#2c9060', '#58d888', '#c0fcc8')),
    (r'_hisui_(coast|highheath|lagoon|mirebog|molten|quarry)$', r'^(fire|iron) ore', ore('#c04c3c', '#e0c078', '#fffaf0')),
    (r'_hisui_(cape|coast|firespit|glacier|highheath|mirelands|ruins|snowwaste)$', r'^(thunder ore|ore of the north)', ore('#b88a5c', '#e0c078', '#fffaf0')),
    (r'_hisui_(celestica|crags|highlands|highwood|quarry|ruins|snowcrag|snowlake|snowpoint)$', r'^(dusk and dawn ore|water ore|ore of the dusk)', ore('#2c4a80', '#4c78b4', '#fffaf0')),
    # green things in the wind
    (r'_hisui_(arches|beach|cape|coast|deadwood|firespit|lagoon|opensea|retreat|shingle|windbreak)$', r'^L:, ', {**GRASS, 'ink': '#b0cc74 #f8e070'}),
    (r'_hisui_(celestica|crags|highlands|highwood|lookout|quarry|skyline)$', r'^L:, ', {**GRASS, 'ink': '#acc068 #f0dc78'}),
    (r'_hisui_(diamond|highheath|mirebog|mirelands|ruins)$', r'^L:, ', {**GRASS, 'ink': '#dcb45c #a4b45c #f0d060'}),
    (r'_hisui_(glacier|icebowl|peak|pearl|snowcrag|snowfield|snowlake|snowpoint|snowwaste)$', r'^L:, ', {**GRASS, 'ink': '#ecf4fc #f8e8a0'}),
    (r'_hisui_(beach|lagoon|opensea|shingle)$', r'^L:; ', {**GRASS, 'name': 'dune_grass', 'ink': '#74a054 #b0cc74', 'hold': 'bottom', 'long': 200}),
    (r'_hisui_deadwood$', r'^L:: ', {**GRASS, 'name': 'withered_grass', 'ink': '#ccbc8c #e8dcb4', 'hold': 'bottom', 'long': 200}),
    (r'_hisui_firespit$', r'^L:: ', {**GRASS, 'name': 'scorched_grass', 'ink': '#d8a868 #f0d060'}),
    (r'_hisui_mirelands$', r'^L:c ', {**FLOWERS, 'name': 'cotton_grass', 'ink': '#ffffff #948474'}),
    (r'_hisui_retreat$', r'^L:P ', {**FLOWERS, 'ink': '#b488f0 #fce070'}),
    (r'_hisui_snowfield$', r'^L:f ', {**FLOWERS, 'ink': '#f8e8a0'}),
    (r'_hisui_(arches|beach|cape|celestica|coast|crags|diamond|highheath|highlands|highwood|lookout|mirebog|mirelands|retreat|ruins|skyline|windbreak)$', r'^L:f ', {**FLOWERS, 'ink': '#ffffff #f8e070 #f0dc78 #f0d060'}),
    (r'_hisui_(retreat|windbreak)$', r'^(more )?reeds', REEDS),
    (r'_hisui_(mirebog|mirelands)$', r'^(more )?reeds', {**REEDS, 'ink': '#a47c3c #80583a #dcb45c #40402c #6c6034 #382c2c #948474'}),
    (r'_hisui_snowcrag$', r'^(more )?reeds', {**REEDS, 'ink': '#6c9c90 #605660 #20443e #3c6c68 #ecf4fc #2c2a38 #8c868c'}),
    (r'_hisui_(retreat|windbreak)$', r'^lily pads', {**SLOW, 'name': 'lily_pads', 'do': 'sway', 'ink': '#b0cc74 #284c3c #74a054 #ffffff #f0a0c0 #5c7cd0', 'a': 1, 'hold': 'none', 'together': True, 'long': 48}),
    (r'_hisui_mirelands$', r'^lily pads', {**SLOW, 'name': 'lily_pads', 'do': 'sway', 'ink': '#dcb45c #40402c #a47c3c #ffffff #e07858', 'a': 1, 'hold': 'none', 'together': True, 'long': 48}),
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
    (r'_hisui_(coast|crags|glacier|highheath|highlands|highwood|lookout|mirebog|mirelands|pearl|retreat|skyline|snowcrag|snowlake|windbreak)$', r'^L:p ', "a river's banks; the water between them is the game's own and moves by itself"),
    (r'_hisui_(cavern_acuity|cavern_valor|sea_cave)$', r'^L:p ', "the banks of a pool; the water between them is the game's own and moves by itself"),
    (r'_hisui_(mirebog|mirelands|snowlake)$', r'^L:O ', "the banks of a pool or the lake; the water between them is the game's own and moves by itself"),
    (r'_hisui_snowlake$', r'^L:j ', "the edge of the ice; the water beside it is the game's own and moves by itself"),
    (r'_hisui_mirelands$', r'^L:K ', 'a cliff of dry rock; only its name speaks of a lake'),
    (r'_hisui_(temple|templeend)$', r'^L:% ', 'broken slabs; only the name speaks of a fall'),
    (r'_hisui_cavern_valor$', r'^flat stone in the water', "stone; the water round it is the game's own and moves by itself"),
    (r'_hisui_retreat$', r'^boards over the stream', 'boards; the stream under them moves by itself'),
    (r'_hisui_glacier$', r'^frozen fall', 'ice: it fell once, and stands'),
    (r'_hisui_highlands$', r'^L:g ', 'short turf; only its name speaks of a spring'),
    (r'_hisui_lava_dome$', r'^L:\. ', 'rock that has gone cold'),
    (r'_hisui_lava_dome$', r'^glow of the fire on the floor', 'its light lies on the floor; the lava beside it moves'),
    (r'_hisui_molten$', r'^mouth of the lava dome', 'black rock round a dark way in'),
    (r'_hisui_pearl$', r'^L:h ', 'a fence of wood'),
    (r'_hisui_windbreak$', r'^belt of the tallest trees', 'firs, they stand in every set'),
]
