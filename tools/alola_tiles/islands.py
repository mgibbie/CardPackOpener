"""Each island has a green of its own. General's lawn, tall grass and trees are General's pieces in General's palettes, which a second
set cannot change; so every island has the first set again, tile for tile, with other greens (a "dress"). A layout names the dress as its
primary set, the engine needs nothing new. What our own palettes hold of General's greens is changed with it.

SETS says which island a set belongs to. A set that several islands use is saved once more for each of them, under its name and the
island's: AlolaShore is Melemele's, AlolaShoreAkala the same in Akala's green, with the same numbers.
"""
import json
import os
import shutil

import gamedata

#            tall grass: light, middle, dark, darkest; lawn: light, itself, dark, darkest
HOENN = ('b4ff83', '83c562', '398b31', '395200', 'a4d5c5', '73c5a4', '41b483', '18a46a')
DRESS = {
    'Melemele': ('e2f67c', 'a8cc4e', '5a9430', '44560c', 'cfe8a2', 'a2d472', '6cbc52', '3a9c40'),       # sun on it, a little yellow
    'Akala': ('b8f47e', '78cc5e', '2f9440', '26560e', 'b2eab0', '7cd486', '44b866', '1c9c50'),          # fresh and full
    'AkalaAsh': ('d8d49a', 'a89c6c', '6e6648', '3e3626', 'c0b8a0', '9c9480', '7c7462', '5e584a'),       # ash on the fire mountain
    'Ulaula': ('e6e07a', 'b4a84c', '7c7a2c', '504608', 'dcd8a0', 'c0bc72', '96984a', '6c7c34'),         # dry and olive
    'UlaulaRain': ('b4cc84', '7a9c5c', '3f6a3c', '2c4018', 'a8c0ae', '7ea08c', '587e6c', '3c6654'),     # wet and grey
    'Poni': ('b8e07c', '7ca664', '3c6e4c', '2c4030', 'b0ccb4', '82b094', '5a8c80', '44706e'),           # dark, a breath of purple in the shade
    'PoniDry': ('f0d47c', 'c89c50', '8c7034', '5c4210', 'eed0a0', 'dcac74', 'c08c58', '9c7046'),        # the canyon's bare earth
}
#        General's rock (its palette 3): the six steps from light to dark, the line round it. Akala's is the yellow stone of Routes 4 and 5, Ula'ula's the rust of Route 12, Poni's the violet stone of its Wilds
ROCK = ('eed5cd', 'deb4a4', 'bd948b', '9c7373', '835a5a', '624152', '413141')
STONE = {'Akala': ('f8e8c0', 'e8c694', 'cc9c68', 'a87850', '80563e', '5c3e38', '3c2c36'),
         'Ulaula': ('fcdcc0', 'eaae88', 'cc805e', 'a65e4a', '7e4640', '5a3438', '3a2636'), 'Poni': ('ece0f0', 'cab8d8', 'a694bc', '8478a2', '665a88', '4c4270', '322c54')}
#        and what our own sets paint with Akala's yellow rock (the bank 'rock' of the meadows and the jungle) is violet there too
VIOLET = {'Poni': ['AlolaFarMeadow', 'AlolaJungle']}
#        and rosy on Melemele, whose meadow lies between cliffs of General's own stone
ROSY = {'Melemele': ['AlolaMeadow']}
#        and grey on Ula'ula, where its meadow lies between Routes 16 and 17
GREYED = {'Ulaula': ['AlolaFarMeadow']}
#        the jungle of Poni stands wall to wall with the woods of the Plains and the Ancient Path: General's own leaves there, and the blue sea
OPEN = {'Poni': ['AlolaJungle']}
SETS = {
    'AlolaIsle': 'Melemele', 'AlolaHomes': 'Melemele', 'AlolaHauoli': 'Melemele', 'AlolaBeachfront': 'Melemele', 'AlolaYard': 'Melemele', 'AlolaMemorial': 'Melemele Akala',
    'AlolaMarina': 'Melemele Akala Ulaula', 'AlolaShore': 'Melemele Akala', 'AlolaStrand': 'Ulaula Poni Melemele', 'AlolaMeadow': 'Melemele Akala', 'AlolaFarMeadow': 'Ulaula Poni', 'AlolaRanch': 'Akala',
    'AlolaHeahea': 'Akala', 'AlolaHeaheaEast': 'Akala', 'AlolaCoastRoad': 'Akala', 'AlolaRoyal': 'Akala', 'AlolaResort': 'Akala', 'AlolaKonikoni': 'Akala', 'AlolaJungle': 'Akala Poni', 'AlolaFalls': 'Akala',
    'AlolaLava': 'Akala AkalaAsh', 'AlolaRust': 'Ulaula', 'AlolaMalie': 'Ulaula', 'AlolaGarden': 'Ulaula', 'AlolaDesert': 'Ulaula', 'AlolaWaste': 'Ulaula',
    # the wall of Po Town parts its wet green from the olive of the island; Route 17 lies outside it
    'AlolaPo': 'UlaulaRain', 'AlolaRain': 'Ulaula', 'AlolaCape': 'Ulaula', 'AlolaHeadland': 'Ulaula', 'AlolaOuterCape': 'Ulaula', 'AlolaPeak': 'Ulaula', 'AlolaSlope': 'Ulaula',
    'AlolaCrag': 'Ulaula Melemele', 'AlolaPoni': 'Poni', 'AlolaBreaker': 'Poni', 'AlolaCanyon': 'PoniDry Poni', 'AlolaSeafolk': 'Poni', 'AlolaAltar': 'Poni', 'AlolaShrine': 'Akala',
}


def names(name):
    """[(tileset, its dress)] of a set: its own name first, then the same for other islands"""
    lands = SETS.get(name.replace('gTileset_', ''), '').split()
    return [(name + (land if k else ''), land) for k, land in enumerate(lands)] or [(name, None)]


def greens(land):
    return dict(zip(HOENN, DRESS[land])) if land else {}


def general_in(land, pals):
    """General's palettes in the island's greens, its rock in the island's stone"""
    swap, stone = greens(land), dict(zip(ROCK, STONE.get(land, ROCK)))
    return [['#' + (stone if b == 3 else {}).get(c[1:], swap.get(c[1:], c[1:])) for c in p] for b, p in enumerate(pals)]


def dress(data, land):
    """the first set in the island's greens, written beside our own"""
    folder, stem = os.path.join(data, 'tilesets'), 'emerald_%s' % gamedata.file_name('AlolaGreen' + land)
    os.makedirs(folder, exist_ok=True)
    pal = gamedata.read('tilesets/emerald_general_pal.json')
    was = pal['pals']
    now = general_in(land, was[:6]) + was[6:]
    from PIL import Image
    im = Image.open(os.path.join(gamedata.DATA, 'tilesets', 'emerald_general_tiles.png')).convert('RGBA')
    h = im.height // 16
    for b in range(6):
        band = im.crop((0, b * h, im.width, b * h + h))
        px, new = band.load(), {tuple(int(a[k:k + 2], 16) for k in (1, 3, 5)): tuple(int(c[k:k + 2], 16) for k in (1, 3, 5)) for a, c in zip(was[b], now[b]) if a != c}
        for y in range(h):
            for x in range(im.width):
                if px[x, y][3] and px[x, y][:3] in new:
                    px[x, y] = new[px[x, y][:3]] + (255,)
        im.paste(band, (0, b * h))
    im.save(os.path.join(folder, stem + '_tiles.png'), optimize=True)
    with open(os.path.join(folder, stem + '_pal.json'), 'w', encoding='utf8', newline='\n') as f:
        json.dump({**pal, 'pals': now}, f, separators=(',', ':'))
    with open(os.path.join(folder, 'emerald_primary_%s_metatiles.json' % gamedata.file_name('AlolaGreen' + land)), 'w', encoding='utf8', newline='\n') as f:
        json.dump({**gamedata.read('tilesets/emerald_primary_general_metatiles.json'), 'tileset': 'gTileset_AlolaGreen' + land}, f, separators=(',', ':'))
    return stem


def worn(s, land):
    """the set's palettes with this island's greens; returns the ones it had"""
    swap, was = greens(land), (s.colours, s.general)
    s.colours = {b: [swap.get(c, c) for c in p] for b, p in s.colours.items()}
    if any(s.name.startswith('gTileset_' + n) for n in VIOLET.get(land, ())):
        from land import PURPLE
        s.colours['rock'] = [swap.get(c, c) for c in PURPLE]
    if any(s.name.startswith('gTileset_' + n) for n in ROSY.get(land, ())):
        from land import rock
        s.colours['rock'] = [swap.get(c, c) for c in rock(' '.join(ROCK))]
    if any(s.name.startswith('gTileset_' + n) for n in GREYED.get(land, ())):
        from land import GREY
        s.colours['rock'] = [swap.get(c, c) for c in GREY]
    if any(s.name.startswith('gTileset_' + n) for n in OPEN.get(land, ())):
        from alola import SEA
        s.colours['shade'] = [swap.get(c.lstrip('#'), c.lstrip('#')) for c in s.general[2]][-15:]
        s.colours['sea'] = [swap.get(c, c) for c in SEA]
    s.general = general_in(land, s.general)
    return was
