"""Pokespire: ORIGINAL sprites for the trainers the games here have no sprite of (.claude/skills/pixel-art/SKILL.md).

  python tools/pokespire_gen_trainers.py [--preview <out.png>]

Writes pokespire/faces/<region>_<name>.png: one 16 x 32 frame each, facing you, clear behind; and (G6) for each of
the same figures pokespire/frames/<region>_<name>.png (48 x 32: stand, step, cheer) and
pokespire/portraits/<region>_<name>.png (48 x 48: its head and shoulders, large) (77 of them: Unova, Kalos,
Alola, Galar, Paldea, and Johto's Archer).

Every figure is DRAWN HERE, from the parts below (a body, hair, headwear, clothes, extras) in colours of our own. They are
new characters made for a trainer's job and type, shown under that trainer's name. None is a likeness of the character
of that name in any game: where a part or a colour would match the canon look, another is chosen on purpose.

A part is 32 rows of 16; '.' leaves what is under it. Its letters are ROLES, coloured by the figure:
  s S h   skin: base, light, shade          K   black (eyes, feet)
  A a d   hair: light, base, dark           W w white, grey
  T t u   top: light, base, dark            y Y accent: base, dark
  B b     bottoms: base, dark               x   shoes
"""
import os
import sys
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
OUT = os.path.join(ROOT, 'pokespire', 'faces')
E = '................'


def part(first_row, *rows):
    """A part's rows, placed from first_row down."""
    for r in rows:
        assert len(r) == 16, r
    return [E] * first_row + list(rows) + [E] * (32 - first_row - len(rows))


BODY = part(14,
    '.....hssssh.....',
    '....hssssssh....',
    '...hsSSSSSSsh...',
    '...sSSSSSSSSs...',
    '..hssssssssssh..',
    '..hssKssssKssh..',
    '...sshsssshss...',
    '....hsshhssh....',
    '.....hhhhhh.....',
    '...uttttttttu...',
    '..utTttttttTtu..',
    '..suttttttttus..',
    '..hutttttttuuh..',
    '....bBBBBBBb....',
    '....bBBbbBBb....',
    '....KxxKKxxK....',
    '....KK....KK....')

# (a BROAD build: the same head on wider shoulders and a wider stance)
BROAD = part(23,
    '..uttttttttttu..',
    '.utTttttttttTtu.',
    '.suttttttttttus.',
    '.huttttttttttuh.',
    '...bBBBBBBBBb...',
    '...bBBBbbBBBb...',
    '...KxxxKKxxxK...',
    '...KKK....KKK...')

# (a POSE: the arm on your right raised in a wave. '_' clears what is under it.)
WAVE = part(21,
    '.............s..',
    '............us..',
    '............tu..',
    '................',
    '............u_..',
    '............u_..')

# (the other arm raised too: WAVE mirrored. Both up is a CHEER.)
WAVE_L = [r[::-1] for r in WAVE]

HAIR = {
    'none': part(0),
    'short': part(12,
        '......dddd......',
        '....ddAAAAdd....',
        '...dAAaaaaAAd...',
        '..dAaaaaaaaaAd..',
        '..daaad..daaad..',
        '..dad......dad..',
        '..d..........d..'),
    'long': part(12,
        '......dddd......',
        '....ddAAAAdd....',
        '...dAAaaaaAAd...',
        '..dAaaaaaaaaAd..',
        '..daaaad.daaad..',
        '..dad......dad..',
        '..da........ad..',
        '..da........ad..',
        '..da........ad..',
        '..dad......dad..',
        '..daad....daad..',
        '..dad......dad..',
        '...d........d...'),
    'spiky': part(11,
        '...d..d..d..d...',
        '..dAd.dAAd.dAd..',
        '..dAAdAAAAdAAd..',
        '..dAAaaaaaaAAd..',
        '..dAaaaaaaaaAd..',
        '..daad.aa.daad..',
        '..dd........dd..'),
    'bun': part(9,
        '......dddd......',
        '.....dAAAAd.....',
        '.....daaaad.....',
        '......dddd......',
        '....ddAAAAdd....',
        '...dAAaaaaAAd...',
        '..dAaaaaaaaaAd..',
        '..daaaaddaaaad..',
        '..dad......dad..',
        '..d..........d..'),
    'bob': part(12,
        '......dddd......',
        '....ddAAAAdd....',
        '...dAAaaaaAAd...',
        '..dAaaaaaaaaAd..',
        '.daaaaaaaaaaaad.',
        '.dad........dad.',
        '.da..........ad.',
        '.da..........ad.',
        '.dad........dad.',
        '..dd........dd..'),
    'curly': part(11,
        '...dAddAAddAd...',
        '..dAAAaAAaAAAd..',
        '.dAaAaaaaaaAaAd.',
        '.daaaaaaaaaaaad.',
        '.dAaaaaaaaaaaAd.',
        '.daad......daad.',
        '.dad........dad.',
        '..d..........d..'),
    'mohawk': part(9,
        '.......dd.......',
        '......dAAd......',
        '......dAad......',
        '......dAad......',
        '......dAad......',
        '......daad......',
        '......daad......'),
    'tails': part(12,
        '......dddd......',
        '....ddAAAAdd....',
        '...dAAaaaaAAd...',
        '.ddAaaaaaaaaAdd.',
        'dAadaad..daadaAd',
        'dad.d......d.dad',
        'dad..........dad',
        '.d............d.'),
}

HEAD = {
    'none': part(0),
    'cap': part(12,
        '......uuuu......',
        '....uuTTTTuu....',
        '...uTTttyyTTu...',
        '..uTttttyyttTu..',
        '..uuuuuuuuuuuu..',
        '.uyyyyyyyyyyyyu.'),
    'wide': part(12,
        '......uuuu......',
        '.....uTTTTu.....',
        '....uTttttTu....',
        '....uyyyyyyu....',
        '.uuuTttttttTuuu.',
        'uTTttttttttttTTu',
        '.uuuuuuuuuuuuuu.'),
    'hood': part(12,
        '......uuuu......',
        '....uuttttuu....',
        '...uttTTTTttu...',
        '..uttTTTTTTttu..',
        '..utTtu..utTtu..',
        '..utu......utu..',
        '..ut........tu..',
        '..ut........tu..',
        '..ut........tu..',
        '...ut......tu...',
        '...uut....tuu...'),
    'hardhat': part(12,
        '......YYYY......',
        '....YYyyyyYY....',
        '...YyyWWyyyyY...',
        '..YyyWyyyyyyyY..',
        '..YyyyyyyyyyyY..',
        '.YYYYYYYYYYYYYY.'),
    'beanie': part(12,
        '......uuuu......',
        '....uuyyyyuu....',
        '...uyyyyyyyyu...',
        '..uyyyyyyyyyyu..',
        '..uYYYYYYYYYYu..'),
    'visor': part(15,
        '..uttttttttttu..',
        '.uTTTTTTTTTTTTu.',
        '..uuuuuuuuuuuu..'),
    'band': part(15,
        '..yyyyyyyyyyyy..',
        '..YYYYYYYYYYYY..'),
    'flier': part(12,
        '......uuuu......',
        '....uuttttuu....',
        '...uttttttttu...',
        '..uwWWwttwWWwu..',
        '..uwwwwuuwwwwu..',
        '..ut........tu..',
        '..ut........tu..',
        '..uu........uu..'),
    'beret': part(11,
        '.....uuuuuu.....',
        '...uuTTTTttuu...',
        '..uTTTttttttuu..',
        '..utttttttttuu..',
        '...uuuuuuuuuu...'),
}

WEAR = {
    'plain': part(0),
    'coat': part(27,
        '...uttttttttu...',
        '...uttuuuuttu...'),
    'robe': part(27,
        '...uttttttttu...',
        '..uttttttttttu..',
        '..uuuuuuuuuuuu..'),
    'shorts': part(28,
        '....hss..ssh....'),
    'skirt': part(27,
        '...bBBBBBBBBb...',
        '..bBBBBBBBBBBb..'),
}

EXTRA = {
    'open': part(23,       # (a jacket worn open over a white shirt)
        '......uWWu......',
        '......uWWu......',
        '......uWWu......',
        '......uwwu......'),
    'stripe': part(24,
        '...yyyyyyyyyy...'),
    'bolt': part(23,
        '.......yy.......',
        '......yy........',
        '......yyyy......',
        '........yy......'),
    'tie': part(23,
        '.....WWyyWW.....',
        '.......yy.......',
        '.......yy.......',
        '.......YY.......'),
    'belt': part(26,
        '...YyyyyyyyyY...'),
    'scarf': part(22,
        '....WWWWWWWW....',
        '.....wWW........',
        '......WW........'),
    'glasses': part(19,
        '...wwKwwwwKww...'),
    'beard': part(20,
        '..dA........Ad..',
        '..daAa....aAad..',
        '...daaAaaAaad...',
        '....ddaaaadd....'),
    'apron': part(23,
        '.....W....W.....',
        '.....WWWWWW.....',
        '.....WWWWWW.....',
        '.....wWWWWw.....'),
    'star': part(24,
        '.......yy.......',
        '......yyyy......',
        '.......yy.......'),
    'vee': part(23,        # (a gi: crossed over, the skin showing at the neck)
        '.....tsssst.....',
        '......tsst......',
        '.......tt.......'),
    'mask': part(20,
        '...uttttttttu...',
        '....utttttttu...'),
}

SKIN = {
    'fair': dict(s='#f6bd94', S='#ffd5b4', h='#de9473'),
    'tan': dict(s='#d99a6c', S='#eab283', h='#b4764c'),
    'deep': dict(s='#9a6240', S='#b47a52', h='#74442a'),
}


def ramp(base):
    """A colour's light, base and dark, by its own hex: ramp('#6a4aa8') -> (light, base, dark)."""
    r, g, b = (int(base[i:i + 2], 16) for i in (1, 3, 5))
    up = tuple(min(255, round(c + (255 - c) * 0.38)) for c in (r, g, b))
    dn = tuple(round(c * 0.52) for c in (r, g, b))
    return ('#%02x%02x%02x' % up, base, '#%02x%02x%02x' % dn)


def figure(skin, hair, hair_col, head, top_col, wear, bottom_col, extras=(), accent='#ffd54a', shoes='#6a4a31', body='slim', pose='stand', frame='stand'):
    """body: 'slim', 'broad' (wider shoulders and stance) or 'small' (a child: two rows shorter, standing on the same floor).
    pose: 'stand' or 'wave' (one arm raised; slim builds only).
    frame (G6): 'stand', 'step' (one foot lifted, the body a pixel lower) or 'cheer' (both arms up on a slim build, and off
    the ground)."""
    A, a, d = ramp(hair_col)
    T, t, u = ramp(top_col)
    _, B, b = ramp(bottom_col)
    _, y, Y = ramp(accent)
    pal = dict(SKIN[skin], A=A, a=a, d=d, T=T, t=t, u=u, B=B, b=b, y=y, Y=Y, x=shoes, K='#000000', W='#ffffff', w='#a8b0c0')
    # (under a hat or a hood the hair is only what shows at the sides: its top rows are dropped)
    hair_rows = HAIR[hair] if head in ('none', 'band', 'visor') else [E if i < 17 else r for i, r in enumerate(HAIR[hair])]
    base = [BROAD[i] if BROAD[i] != E else r for i, r in enumerate(BODY)] if body == 'broad' else BODY
    # (each layer with where it comes from: the light needs to know what is hair or a hat, and what is the body)
    layers = [(base, 'body'), (WEAR[wear], 'body')] + [(EXTRA[e], 'body') for e in extras if e not in ('glasses', 'beard', 'mask')]
    if (pose == 'wave' or frame == 'cheer') and body == 'slim':
        layers.append((WAVE, 'body'))
    if frame == 'cheer' and body == 'slim':
        layers.append((WAVE_L, 'body'))
    layers += [(hair_rows, 'over')] + [(EXTRA[e], 'face') for e in extras if e in ('glasses', 'beard', 'mask')] + [(HEAD[head], 'over')]
    grid = [[None] * 16 for _ in range(32)]   # (the role letter and its layer at each pixel, or None for clear)
    for rows, src in layers:
        for y_, row in enumerate(rows):
            for x_, ch in enumerate(row):
                if ch == '_':
                    grid[y_][x_] = None
                elif ch != '.':
                    grid[y_][x_] = (ch, src)
    # ---- the light comes from above:
    for y_ in range(1, 32):
        for x_ in range(16):
            here, above = grid[y_][x_], grid[y_ - 1][x_]
            if not here or not above:
                continue
            # (hair or a hat throws a shadow on the skin just under it, on the side away from the light: all the way
            #  across, it greyed the whole forehead)
            if here[0] in 'sS' and above[1] == 'over' and x_ >= 8:
                grid[y_][x_] = ('h', here[1])
            # (and the chin on the top of the chest)
            elif here[0] in 'tT' and here[1] == 'body' and above[0] in 'sSh' and above[1] == 'body' and 4 <= x_ <= 11:
                grid[y_][x_] = ('u', here[1])
    # (the side away from the light: the last lit pixel of each row of clothes on your right goes to its dark shade)
    for y_ in range(23, 30):
        xs = [x_ for x_ in range(16) if grid[y_][x_] and grid[y_][x_][0] in 'tTB']
        if len(xs) >= 6:
            x_ = xs[-1]
            grid[y_][x_] = ('u' if grid[y_][x_][0] in 'tT' else 'b', grid[y_][x_][1])
    im = Image.new('RGBA', (16, 32), (0, 0, 0, 0))
    px = im.load()
    for y_ in range(32):
        for x_ in range(16):
            if grid[y_][x_]:
                c = pal[grid[y_][x_][0]]
                px[x_, y_] = tuple(int(c[i:i + 2], 16) for i in (1, 3, 5)) + (255,)
    if frame == 'step':
        # (a step: the foot on your left lifts a pixel, and everything above the legs sinks a pixel onto the other)
        step = Image.new('RGBA', (16, 32), (0, 0, 0, 0))
        step.paste(im.crop((0, 0, 16, 27)), (0, 1))
        step.paste(im.crop((8, 27, 16, 32)), (8, 27))
        step.paste(im.crop((0, 28, 8, 32)), (0, 27))
        im = step
    elif frame == 'cheer':
        # (a cheer: off the ground, by 2 pixels)
        up = Image.new('RGBA', (16, 32), (0, 0, 0, 0))
        up.paste(im.crop((0, 2, 16, 32)), (0, 0))
        im = up
    if body == 'small':
        # (a row out of the chest and one out of the legs; everything above comes down to stand on the same floor)
        rows = [im.crop((0, r, 16, r + 1)) for r in range(32) if r not in (25, 28)]
        im = Image.new('RGBA', (16, 32), (0, 0, 0, 0))
        for i, r in enumerate(rows):
            im.paste(r, (0, i + 2))
    return im


# ---- who is who. Each is OUR OWN figure for the job and type; the note says what the look is.
TRAINERS = {
    'unova': {
        # (name in the campaign's data: file, figure)
        'Cilan': ('cilan', dict(skin='tan', hair='short', hair_col='#6a4428', head='wide', top_col='#5aa846', wear='plain', bottom_col='#7a6a4a', extras=('apron',), accent='#c8a050')),            # a gardener in a straw hat
        'Lenora': ('lenora', dict(skin='fair', hair='bun', hair_col='#9aa0aa', head='none', top_col='#d8c8a0', wear='coat', bottom_col='#6a5a4a', extras=('glasses',))),                             # a curator: grey bun, glasses, cream coat
        'Burgh': ('burgh', dict(skin='deep', hair='short', hair_col='#28242c', head='beret', top_col='#e07830', wear='plain', bottom_col='#4a5a3a', extras=('stripe',), accent='#b8d848')),          # a painter in an orange beret
        'Elesa': ('elesa', dict(skin='tan', hair='spiky', hair_col='#c8402c', head='none', top_col='#3068c8', wear='plain', bottom_col='#28303c', extras=('bolt',), accent='#ffe040', pose='wave')),             # red spiky hair, a blue jacket with a bolt
        'Clay': ('clay', dict(skin='fair', hair='short', hair_col='#b0b0b0', head='hardhat', top_col='#e08030', wear='plain', bottom_col='#5a4a3a', extras=('beard',), accent='#f0c830', body='broad')),            # a site foreman: hard hat, grey beard
        'Skyla': ('skyla', dict(skin='deep', hair='bob', hair_col='#28242c', head='flier', top_col='#b08858', wear='coat', bottom_col='#4a4038', extras=('scarf',))),                                # a flier: leather cap and goggles, a white scarf
        'Brycen': ('brycen', dict(skin='fair', hair='none', hair_col='#ffffff', head='hood', top_col='#a8d8f0', wear='coat', bottom_col='#3a5a7a', extras=('belt',), accent='#f0f8ff')),             # a white-blue parka, hood up
        'Drayden': ('drayden', dict(skin='tan', hair='long', hair_col='#4a2a6a', head='none', top_col='#a02830', wear='robe', bottom_col='#501418', extras=('star',), accent='#f0c040', body='broad')),            # long violet hair, a red robe
        'Shauntal': ('shauntal', dict(skin='fair', hair='none', hair_col='#000000', head='hood', top_col='#5a4a78', wear='robe', bottom_col='#2a2038', extras=('belt',), accent='#b8a8e0')),         # a dusk-violet hooded robe
        'Marshal': ('marshal', dict(skin='fair', hair='short', hair_col='#28242c', head='band', top_col='#f0ece0', wear='plain', bottom_col='#e0dccc', extras=('vee', 'belt'), accent='#c83030', body='broad')),   # a white gi, a red belt and headband
        'Grimsley': ('grimsley', dict(skin='fair', hair='long', hair_col='#c8ccd8', head='wide', top_col='#3a3440', wear='coat', bottom_col='#28242c', extras=(), accent='#903040')),               # silver hair under a wide dark hat
        'Caitlin': ('caitlin', dict(skin='deep', hair='bob', hair_col='#30a8a0', head='none', top_col='#4a3a90', wear='robe', bottom_col='#2a2058', extras=('star',), accent='#f0d870')),            # a teal bob, an indigo robe with a star
        'Alder': ('alder', dict(skin='tan', hair='short', hair_col='#a8a8a8', head='cap', top_col='#b89860', wear='coat', bottom_col='#5a5040', extras=('beard',), accent='#3a8a4a', body='broad')),               # an old traveller: green cap, grey beard, long coat
        'Cheren': ('cheren', dict(skin='fair', hair='spiky', hair_col='#8a5a30', head='none', top_col='#c83838', wear='plain', bottom_col='#3a4a6a', extras=('open',), pose='wave')),                             # brown spiky hair, a red jacket worn open
        'Team Plasma': ('plasma', dict(skin='tan', hair='short', hair_col='#28242c', head='cap', top_col='#7a2838', wear='plain', bottom_col='#3a3438', extras=('mask', 'stripe'), accent='#e8e0d0')),  # a grunt: maroon cap and mask
        'Ghetsis': ('ghetsis', dict(skin='fair', hair='short', hair_col='#8a8e98', head='none', top_col='#28305a', wear='coat', bottom_col='#1c2038', extras=('tie',), accent='#e8c040', body='broad')),           # slicked grey hair, a navy coat, a gold tie
    },
    'kalos': {
        'Viola': ('viola', dict(skin='deep', hair='bun', hair_col='#28242c', head='visor', top_col='#8a58b8', wear='plain', bottom_col='#8a7a5a', extras=('stripe',), accent='#b8d848')),   # a black bun under a visor, a violet top
        'Grant': ('grant', dict(skin='fair', hair='short', hair_col='#b84830', head='beanie', top_col='#e08838', wear='plain', bottom_col='#5a5a62', extras=('stripe',), accent='#8a8e98')),   # a climber: red hair under a grey beanie, an orange jacket
        'Korrina': ('korrina', dict(skin='tan', hair='short', hair_col='#28242c', head='band', top_col='#2c3c78', wear='plain', bottom_col='#28305a', extras=('vee', 'belt'), accent='#40a8e0', pose='wave')),   # a navy gi, a blue belt and headband
        'Ramos': ('ramos', dict(skin='deep', hair='none', hair_col='#ffffff', head='wide', top_col='#7a9a4a', wear='plain', bottom_col='#6a5038', extras=('apron',), accent='#d8b868')),   # an old gardener in a straw hat and apron
        'Clemont': ('clemont', dict(skin='deep', hair='curly', hair_col='#28242c', head='none', top_col='#e8c838', wear='coat', bottom_col='#3a3a44', extras=('bolt',), accent='#3068c8')),   # black curls, a yellow coat with a blue bolt
        'Valerie': ('valerie', dict(skin='fair', hair='bob', hair_col='#e888b0', head='none', top_col='#88d8b8', wear='robe', bottom_col='#3a7a68', extras=('star',), accent='#ffffff')),   # a pink bob, a mint robe
        'Olympia': ('olympia', dict(skin='tan', hair='long', hair_col='#e0e4ec', head='none', top_col='#2a8a90', wear='robe', bottom_col='#184a50', extras=('belt',), accent='#f0d870')),   # long white hair, a teal robe
        'Wulfric': ('wulfric', dict(skin='deep', hair='none', hair_col='#000000', head='hood', top_col='#2c4a88', wear='coat', bottom_col='#3a3a44', extras=('stripe',), accent='#d8f0ff', body='broad')),   # a navy parka, hood up
        'Malva': ('malva', dict(skin='fair', hair='long', hair_col='#28242c', head='none', top_col='#e86828', wear='coat', bottom_col='#4a2018', extras=('belt',), accent='#f0c040')),   # long black hair, an orange coat
        'Siebold': ('siebold', dict(skin='tan', hair='short', hair_col='#6a4428', head='cap', top_col='#2a78a8', wear='plain', bottom_col='#e8e4d8', extras=('stripe',), accent='#ffffff')),   # a harbour hand: blue cap and top, white trousers
        'Wikstrom': ('wikstrom', dict(skin='fair', hair='short', hair_col='#9a9ea8', head='beanie', top_col='#8a92a0', wear='coat', bottom_col='#4a4e58', extras=('beard',), accent='#c8ccd8', body='broad')),   # a smith: grey beard, steel-grey coat
        'Drasna': ('drasna', dict(skin='fair', hair='long', hair_col='#a8a8b0', head='none', top_col='#3a8a58', wear='robe', bottom_col='#1c4a30', extras=('star',), accent='#f0c040')),   # long grey hair, a green robe
        'Diantha': ('diantha', dict(skin='deep', hair='bob', hair_col='#c83838', head='none', top_col='#2c2830', wear='coat', bottom_col='#1c1820', extras=('star',), accent='#f0c840')),   # a red bob, a black coat with a gold star
        'Shauna': ('shauna', dict(skin='fair', hair='short', hair_col='#3878c8', head='none', top_col='#f0d048', wear='skirt', bottom_col='#e07838', extras=(), pose='wave')),   # short blue hair, a yellow top, an orange skirt
        'Team Flare': ('flare', dict(skin='fair', hair='short', hair_col='#6a4428', head='cap', top_col='#2a8a88', wear='plain', bottom_col='#3a3a44', extras=('mask', 'stripe'), accent='#f0f0e8')),   # a grunt: teal cap and mask
        'Lysandre': ('lysandre', dict(skin='fair', hair='short', hair_col='#8a8e98', head='none', top_col='#f0ece0', wear='coat', bottom_col='#3a3a44', extras=('glasses', 'tie'), accent='#c83030', body='broad')),   # grey hair, glasses, a white coat, a red tie
    },
    'alola': {
        'Ilima': ('ilima', dict(skin='tan', hair='spiky', hair_col='#28242c', head='none', top_col='#48a868', wear='plain', bottom_col='#e8e0c8', extras=('open',))),   # black spiky hair, a green jacket worn open
        'Hala': ('hala', dict(skin='deep', hair='bun', hair_col='#28242c', head='none', top_col='#c83838', wear='plain', bottom_col='#3a3038', extras=('vee', 'belt'), accent='#f0f0e8', body='broad')),   # a black topknot, a red gi, a white belt
        'Lana': ('lana', dict(skin='fair', hair='tails', hair_col='#e88838', head='none', top_col='#2aa8a8', wear='shorts', bottom_col='#285a88', extras=('stripe',), accent='#ffffff', pose='wave')),   # orange bunches, a teal top, shorts
        'Kiawe': ('kiawe', dict(skin='fair', hair='short', hair_col='#e8c848', head='band', top_col='#e86828', wear='shorts', bottom_col='#4a2a20', extras=(), accent='#c83030')),   # short blond hair, a red headband, an orange top
        'Mallow': ('mallow', dict(skin='deep', hair='bun', hair_col='#e878a8', head='none', top_col='#58a848', wear='plain', bottom_col='#6a5a40', extras=('apron',), pose='wave')),   # a cook: a pink bun, a white apron
        'Olivia': ('olivia', dict(skin='fair', hair='long', hair_col='#7a4a28', head='beret', top_col='#b89868', wear='coat', bottom_col='#5a5048', extras=())),   # long brown hair, a sand beret and coat
        'Sophocles': ('sophocles', dict(skin='deep', hair='short', hair_col='#28242c', head='none', top_col='#7a48b8', wear='plain', bottom_col='#3a3a44', extras=('glasses', 'bolt'), accent='#ffe040', body='small')),   # glasses, a purple top with a bolt
        'Acerola': ('acerola', dict(skin='tan', hair='bob', hair_col='#e8e8f0', head='none', top_col='#58506a', wear='robe', bottom_col='#2a2438', extras=('belt',), accent='#b8a8e0', body='small')),   # a white bob, a slate robe
        'Kahili': ('kahili', dict(skin='deep', hair='short', hair_col='#c83838', head='beret', top_col='#f0a8c0', wear='skirt', bottom_col='#e8e8f0', extras=())),   # short red hair, a pink beret and top, a white skirt
        'Kukui': ('kukui', dict(skin='fair', hair='spiky', hair_col='#9a9ea8', head='none', top_col='#2a8a78', wear='coat', bottom_col='#5a4a3a', extras=('open',), body='broad')),   # grey spiky hair, a teal coat worn open
        'Hau': ('hau', dict(skin='fair', hair='curly', hair_col='#c84828', head='none', top_col='#3878c8', wear='shorts', bottom_col='#e8e0c8', extras=('stripe',), accent='#ffffff', pose='wave')),   # red curls, a blue top, shorts
        'Team Skull': ('skull', dict(skin='tan', hair='short', hair_col='#e8c848', head='cap', top_col='#6a7078', wear='plain', bottom_col='#2c2c34', extras=('mask', 'stripe'), accent='#58c858')),   # a grunt: grey cap and mask, a green stripe
        'Guzma': ('guzma', dict(skin='deep', hair='mohawk', hair_col='#8a48c8', head='none', top_col='#c83030', wear='plain', bottom_col='#2c2c34', extras=('open',), body='broad')),   # a violet mohawk, a red jacket worn open
    },
    'galar': {
        'Milo': ('milo', dict(skin='deep', hair='curly', hair_col='#28242c', head='none', top_col='#e8e0c8', wear='plain', bottom_col='#3868a8', extras=('apron',), accent='#48a848')),   # a farmhand: black curls, a white apron
        'Nessa': ('nessa', dict(skin='fair', hair='short', hair_col='#e8d068', head='visor', top_col='#2878c8', wear='shorts', bottom_col='#e8e8f0', extras=('stripe',), accent='#ffffff')),   # short blond hair, a blue visor and top, shorts
        'Kabu': ('kabu', dict(skin='deep', hair='none', hair_col='#28242c', head='none', top_col='#c83828', wear='plain', bottom_col='#3a3038', extras=('beard', 'belt'), accent='#f0c040', body='broad')),   # bald with a black beard, a red top
        'Bea': ('bea', dict(skin='fair', hair='tails', hair_col='#c84828', head='none', top_col='#2c2c34', wear='plain', bottom_col='#2c2c34', extras=('vee', 'belt'), accent='#f0c040', pose='wave')),   # red bunches, a black gi, a gold belt
        'Opal': ('opal', dict(skin='tan', hair='bun', hair_col='#e8e8f0', head='none', top_col='#e888b0', wear='robe', bottom_col='#a04870', extras=('glasses',))),   # a white bun, glasses, a pink robe
        'Melony': ('melony', dict(skin='deep', hair='long', hair_col='#7a4a28', head='none', top_col='#b8a8e8', wear='coat', bottom_col='#4a4468', extras=('scarf',))),   # long brown hair, a lilac coat, a white scarf
        'Piers': ('piers', dict(skin='fair', hair='mohawk', hair_col='#48b858', head='none', top_col='#2c2830', wear='plain', bottom_col='#2c2830', extras=('stripe',), accent='#e84888')),   # a green mohawk, a black top with a pink stripe
        'Raihan': ('raihan', dict(skin='fair', hair='spiky', hair_col='#3868c8', head='none', top_col='#8a2838', wear='plain', bottom_col='#2c2c34', extras=('open',))),   # blue spiky hair, a dark red jacket worn open
        'Marnie': ('marnie', dict(skin='tan', hair='short', hair_col='#e8e8f0', head='beanie', top_col='#7a7e88', wear='coat', bottom_col='#3a3a44', extras=(), accent='#8a48c8')),   # white hair under a violet beanie, a grey coat
        'Bede': ('bede', dict(skin='deep', hair='short', hair_col='#28242c', head='none', top_col='#f0e8d0', wear='coat', bottom_col='#6a5a4a', extras=('star',), accent='#e868a8')),   # a cream coat with a pink star
        'Gordie': ('gordie', dict(skin='tan', hair='curly', hair_col='#7a4a28', head='none', top_col='#8a8478', wear='plain', bottom_col='#4a4038', extras=('open',), body='broad')),   # brown curls, a stone-grey jacket worn open
        'Allister': ('allister', dict(skin='fair', hair='bob', hair_col='#e8e8f0', head='wide', top_col='#4a4458', wear='robe', bottom_col='#2a2438', extras=(), accent='#8a78b8', body='small')),   # a white bob under a wide dark hat, a grey robe
        'Leon': ('leon', dict(skin='deep', hair='spiky', hair_col='#c83828', head='none', top_col='#f0ece0', wear='coat', bottom_col='#3a3a44', extras=('belt',), accent='#f0c040', body='broad')),   # red spiky hair, a white coat, a gold belt
        'Hop': ('hop', dict(skin='fair', hair='short', hair_col='#e88838', head='none', top_col='#48a858', wear='plain', bottom_col='#3a4a6a', extras=('open',), pose='wave')),   # orange hair, a green jacket worn open
        'Macro Cosmos': ('macro', dict(skin='fair', hair='short', hair_col='#28242c', head='cap', top_col='#8a8e98', wear='plain', bottom_col='#2c3458', extras=('glasses', 'tie'), accent='#2c3458')),   # a staffer: navy cap, glasses, a tie
        'Chairman Rose': ('rose', dict(skin='fair', hair='short', hair_col='#e8d068', head='none', top_col='#7a2838', wear='coat', bottom_col='#2c2830', extras=('tie',), accent='#f0c040')),   # blond hair, a maroon coat, a gold tie
    },
    'paldea': {
        'Katy': ('katy', dict(skin='deep', hair='bob', hair_col='#48a858', head='beret', top_col='#f0d048', wear='skirt', bottom_col='#8a6a3a', extras=('stripe',), accent='#b8d848', pose='wave')),   # a green bob, a yellow beret and top
        'Brassius': ('brassius', dict(skin='fair', hair='long', hair_col='#9a9ea8', head='none', top_col='#7a5a38', wear='coat', bottom_col='#3a3a34', extras=('scarf',))),   # long grey hair, a brown coat, a white scarf
        'Iono': ('iono', dict(skin='tan', hair='short', hair_col='#28242c', head='cap', top_col='#f0f0e8', wear='plain', bottom_col='#3a3a44', extras=('bolt',), accent='#e87828', pose='wave')),   # an orange cap, a white top with a bolt
        'Kofu': ('kofu', dict(skin='fair', hair='short', hair_col='#c84828', head='wide', top_col='#285a98', wear='plain', bottom_col='#6a5a40', extras=('beard',), accent='#e8e0c8', body='broad')),   # a fisher: a red beard, a wide hat, a blue top
        'Larry': ('larry', dict(skin='deep', hair='short', hair_col='#28242c', head='none', top_col='#7a6a50', wear='coat', bottom_col='#3a3a34', extras=('tie',), accent='#c83030')),   # an office worker: a brown coat, a red tie
        'Ryme': ('ryme', dict(skin='fair', hair='mohawk', hair_col='#28242c', head='none', top_col='#e8b828', wear='plain', bottom_col='#2c2830', extras=('stripe',), accent='#8a48c8')),   # a black mohawk, a gold top with a violet stripe
        'Tulip': ('tulip', dict(skin='deep', hair='bun', hair_col='#e8d068', head='none', top_col='#c83850', wear='robe', bottom_col='#701828', extras=('star',), accent='#f0d870')),   # a blond bun, a red robe with a star
        'Grusha': ('grusha', dict(skin='tan', hair='short', hair_col='#28242c', head='beanie', top_col='#f0c838', wear='coat', bottom_col='#3a4a6a', extras=('glasses',), accent='#c83030')),   # a red beanie, glasses, a yellow coat
        'Rika': ('rika', dict(skin='fair', hair='spiky', hair_col='#e8e8f0', head='none', top_col='#e07830', wear='plain', bottom_col='#4a3a2a', extras=('open',))),   # white spiky hair, an orange jacket worn open
        'Poppy': ('poppy', dict(skin='deep', hair='bob', hair_col='#e88838', head='none', top_col='#8a92a0', wear='skirt', bottom_col='#5a6270', extras=('stripe',), accent='#f0f0e8', body='small')),   # an orange bob, a steel-grey top and skirt
        'Hassel': ('hassel', dict(skin='deep', hair='long', hair_col='#28242c', head='none', top_col='#6a3a98', wear='robe', bottom_col='#3a1c58', extras=('belt',), accent='#f0c040', body='broad')),   # long black hair, a violet robe, a gold belt
        'Geeta': ('geeta', dict(skin='fair', hair='bob', hair_col='#c8ccd8', head='none', top_col='#2a8a88', wear='coat', bottom_col='#1c3a40', extras=('star',), accent='#f0d870')),   # a silver bob, a teal coat with a star
        'Nemona': ('nemona', dict(skin='fair', hair='short', hair_col='#e878a8', head='band', top_col='#3868c8', wear='shorts', bottom_col='#e8e0c8', extras=(), accent='#f0f0e8', pose='wave')),   # short pink hair, a white headband, a blue top
        'Team Star': ('star', dict(skin='tan', hair='short', hair_col='#7a4a28', head='cap', top_col='#2c2830', wear='plain', bottom_col='#2c2830', extras=('mask', 'stripe'), accent='#8a48c8')),   # a grunt: a black cap and mask, a violet stripe
        'Penny': ('penny', dict(skin='deep', hair='long', hair_col='#28242c', head='beanie', top_col='#b8a8e8', wear='coat', bottom_col='#4a4468', extras=(), accent='#8a8e98')),   # long black hair under a grey beanie, a lilac coat
    },
    'johto': {
        'Archer': ('archer', dict(skin='tan', hair='short', hair_col='#7a4a28', head='none', top_col='#2c2830', wear='coat', bottom_col='#1c1820', extras=('tie',), accent='#c83030')),   # brown hair, a black coat, a red tie
    },
}


def frames_of(spec):
    """A figure's three frames side by side (48 x 32): stand, step, cheer."""
    sheet = Image.new('RGBA', (48, 32), (0, 0, 0, 0))
    for i, fr in enumerate(('stand', 'step', 'cheer')):
        sheet.paste(figure(**dict(spec, frame=fr)), (i * 16, 0))
    return sheet


def portrait_of(spec):
    """A figure's portrait (48 x 48), DRAWN at that size from the same things the figure is made of: its skin, its
    hair and how it is cut, what is on its head, what it wears and its extras. The same original character as the small
    figure, in the same colours, with the room to have a face: eyes with a light in them, brows, a mouth, shaded hair.
    (Until 2026-12-14 a portrait was the small figure three times the size: blocky, and nothing the figure did not have.)"""
    from PIL import ImageDraw
    rgb = lambda h: tuple(int(h[i:i + 2], 16) for i in (1, 3, 5)) + (255,)
    mixed = lambda a, b, t: tuple(round(x + (y - x) * t) for x, y in zip(rgb(a)[:3], rgb(b)[:3])) + (255,)
    skin = SKIN[spec['skin']]
    S, SL, SD = rgb(skin['s']), rgb(skin['S']), rgb(skin['h'])
    HL, H, HD = (rgb(c) for c in ramp(spec['hair_col']))
    TL, T, TD = (rgb(c) for c in ramp(spec['top_col']))
    AL, A, AD = (rgb(c) for c in ramp(spec.get('accent', '#ffd54a')))
    K, W, G = (16, 16, 24, 255), (255, 255, 255, 255), (168, 176, 192, 255)
    hair, head, extras, wear = spec['hair'], spec.get('head', 'none'), spec.get('extras', ()), spec.get('wear', 'plain')
    small, broad = spec.get('body') == 'small', spec.get('body') == 'broad'
    out = Image.new('RGBA', (48, 48), K)
    d = ImageDraw.Draw(out)
    # ---- behind: bands of the colour it wears, darkened, with flat rays
    light, base, dark = ramp(spec['top_col'])
    for y in range(48):
        d.line([(0, y), (47, y)], fill=mixed(dark, '#101018', 0.55 if y < 16 else 0.4 if y < 32 else 0.25))
    px = out.load()
    for y in range(48):
        for x in range(48):
            dx, dy = x - 24, y - 26
            if dx * dx + dy * dy > 144 and ((dx * 3 > dy) != (dx > -dy * 3)) and ((abs(dx) + abs(dy)) // 6) % 2 == 0:
                px[x, y] = mixed(base, '#101018', 0.45)
    cx, cy = 24, 23 if small else 21          # (the middle of the face; a child's sits lower, with a rounder head)
    rx, ry = (12, 12) if small else (11, 13)
    # ---- long hair falls behind the shoulders
    if hair in ('long', 'bob') and head != 'hood':
        low = 44 if hair == 'long' else cy + ry + 3
        d.rectangle([cx - rx - 4, cy - 4, cx + rx + 4, low], fill=H)
        d.rectangle([cx - rx - 4, cy - 4, cx - rx - 2, low], fill=HL)
        d.rectangle([cx + rx + 2, cy - 4, cx + rx + 4, low], fill=HD)
    if hair == 'tails' and head != 'hood':
        for sx in (-1, 1):
            d.ellipse([cx + sx * (rx + 6) - 5, cy - 6, cx + sx * (rx + 6) + 5, cy + 8], fill=H)
            d.ellipse([cx + sx * (rx + 6) - 3, cy - 5, cx + sx * (rx + 6) + 1, cy], fill=HL)
    # ---- shoulders and what it wears
    sw = 21 if broad else 17
    d.polygon([(cx - sw, 47), (cx - sw + 3, 39), (cx - 6, 36), (cx + 6, 36), (cx + sw - 3, 39), (cx + sw, 47)], fill=T)
    d.polygon([(cx - sw + 3, 39), (cx - 6, 36), (cx - 2, 36), (cx - sw + 6, 40)], fill=TL)
    d.polygon([(cx + sw - 7, 41), (cx + sw - 3, 39), (cx + sw, 47), (cx + sw - 5, 47)], fill=TD)
    # (the neck, and a shadow under the chin)
    d.rectangle([cx - 4, cy + ry - 3, cx + 4, 38], fill=S)
    d.rectangle([cx - 4, cy + ry - 1, cx + 4, cy + ry + 1], fill=SD)
    if 'vee' in extras:
        d.polygon([(cx - 6, 36), (cx + 6, 36), (cx, 45)], fill=S)
        d.line([(cx - 6, 36), (cx, 45)], fill=TD); d.line([(cx + 6, 36), (cx, 45)], fill=TD)
    if 'open' in extras:
        d.polygon([(cx - 5, 37), (cx + 5, 37), (cx + 3, 47), (cx - 3, 47)], fill=W)
        d.line([(cx - 5, 37), (cx - 3, 47)], fill=TD); d.line([(cx + 5, 37), (cx + 3, 47)], fill=TD)
    if 'tie' in extras:
        d.polygon([(cx - 6, 37), (cx + 6, 37), (cx + 4, 41), (cx - 4, 41)], fill=W)
        d.polygon([(cx - 2, 38), (cx + 2, 38), (cx + 1, 47), (cx - 1, 47)], fill=A)
        d.rectangle([cx - 2, 38, cx + 2, 40], fill=AD)
    if 'apron' in extras:
        d.rectangle([cx - 8, 40, cx + 8, 47], fill=W)
        d.line([(cx - 8, 40), (cx - 5, 36)], fill=W); d.line([(cx + 8, 40), (cx + 5, 36)], fill=W)
        d.rectangle([cx - 8, 45, cx + 8, 47], fill=G)
    if 'stripe' in extras:
        d.rectangle([cx - sw + 3, 42, cx + sw - 3, 43], fill=A)
    if 'belt' in extras:
        d.rectangle([cx - sw + 2, 45, cx + sw - 2, 46], fill=A)
    if 'star' in extras:
        d.rectangle([cx - 1, 40, cx + 1, 44], fill=A); d.rectangle([cx - 3, 41, cx + 3, 43], fill=A); d.point((cx, 42), fill=W)
    if 'bolt' in extras:
        d.polygon([(cx + 1, 39), (cx - 3, 43), (cx, 43), (cx - 1, 46), (cx + 3, 42), (cx, 42)], fill=A)
    if wear == 'robe':
        d.line([(cx, 38), (cx, 47)], fill=TD)
    if 'scarf' in extras:
        d.rectangle([cx - 8, cy + ry, cx + 8, cy + ry + 4], fill=W)
        d.rectangle([cx - 8, cy + ry + 3, cx + 8, cy + ry + 4], fill=G)
        d.rectangle([cx + 3, cy + ry + 4, cx + 7, 44], fill=W)
    # ---- a hood wraps the head (in what it wears)
    if head == 'hood':
        d.ellipse([cx - rx - 5, cy - ry - 6, cx + rx + 5, cy + ry + 6], fill=T)
        d.ellipse([cx - rx - 5, cy - ry - 6, cx + rx - 2, cy + ry - 2], fill=TL)
        d.ellipse([cx - rx - 2, cy - ry - 3, cx + rx + 2, cy + ry + 4], fill=TD)
    # ---- the head: ears, the face, and its shaded side
    for sx in (-1, 1):
        d.ellipse([cx + sx * rx - 2, cy - 1, cx + sx * rx + 2, cy + 5], fill=S if sx < 0 else SD)
    d.ellipse([cx - rx, cy - ry, cx + rx, cy + ry], fill=S)
    for y in range(cy - ry, cy + ry + 1):       # (light from the upper left: the right edge of the face is in shade)
        for x in range(cx + rx - 3, cx + rx + 1):
            if px[x, y] == S:
                px[x, y] = SD
    d.ellipse([cx - rx + 2, cy - ry + 2, cx - 2, cy - 3], fill=SL)
    # ---- the face
    # (no two faces are quite alike: each figure's own eyes, brows, mouth and marks, chosen from what it is made of,
    #  so a figure always has the same face. Until 2026-12-14 all 77 shared one.)
    import zlib
    pick = zlib.crc32(repr(sorted((k, str(v)) for k, v in spec.items())).encode('utf-8'))
    eyes, mouth, brows, marks = pick % 4, (pick >> 3) % 4, (pick >> 6) % 3, (pick >> 9) % 5
    if spec.get('pose') == 'wave' and mouth == 1:
        mouth = 2                               # (a figure that waves is not straight-faced)
    lip = mixed(skin['h'], '#602020', 0.5)
    brow = HD if hair != 'none' else SD
    ey = cy + 2
    for sx in (-1, 1):
        ex = cx + sx * 5
        if eyes == 0:                           # round, with a light in them
            d.rectangle([ex - 2, ey - 2, ex + 2, ey + 2], fill=W)
            d.rectangle([ex - 1, ey - 2, ex + 1, ey + 2], fill=K)
            d.point((ex - 1, ey - 2), fill=W)
        elif eyes == 1:                         # narrow
            d.rectangle([ex - 2, ey - 1, ex + 2, ey + 1], fill=W)
            d.rectangle([ex - 1, ey - 1, ex + 1, ey + 1], fill=K)
            d.point((ex - 1, ey - 1), fill=W)
            d.line([(ex - 2, ey - 2), (ex + 2, ey - 2)], fill=SD)
        elif eyes == 2:                         # wide, with a big light
            d.rectangle([ex - 2, ey - 3, ex + 2, ey + 2], fill=W)
            d.rectangle([ex - 1, ey - 2, ex + 1, ey + 2], fill=K)
            d.rectangle([ex - 1, ey - 2, ex, ey - 1], fill=W)
            d.point((ex + 1, ey + 2), fill=mixed(skin['h'], '#4060c0', 0.6))
        else:                                   # dark and small, under a heavy lid
            d.rectangle([ex - 2, ey - 1, ex + 2, ey + 2], fill=W)
            d.rectangle([ex - 1, ey, ex + 1, ey + 2], fill=K)
            d.line([(ex - 3, ey - 2), (ex + 3, ey - 2)], fill=K)
        if brows == 0:
            d.line([(ex - 3, ey - 5), (ex + 2, ey - 5)], fill=brow)
        elif brows == 1:                        # raised toward the middle
            d.line([(ex - 3 * sx, ey - 5), (ex + 2 * sx, ey - 6)], fill=brow)
            d.point((ex + 3 * sx, ey - 6), fill=brow)
        else:                                   # thick and low
            d.rectangle([ex - 3, ey - 5, ex + 2, ey - 4], fill=brow)
        d.point((ex - 3 * sx, ey + 4), fill=mixed(skin['s'], '#e86878', 0.45))
        d.point((ex - 4 * sx, ey + 4), fill=mixed(skin['s'], '#e86878', 0.45))
        if marks == 0:                          # freckles
            for fx, fy in ((-1, 5), (1, 5), (0, 6)):
                d.point((ex + fx - sx, ey + fy), fill=SD)
    if marks == 1:                              # a beauty mark
        d.point((cx + 6, ey + 6), fill=K)
    d.point((cx + 1, ey + 3), fill=SD); d.point((cx + 1, ey + 4), fill=SD)
    if mouth == 0:                              # a smile
        d.line([(cx - 3, ey + 7), (cx + 3, ey + 7)], fill=lip)
        d.point((cx - 4, ey + 6), fill=lip); d.point((cx + 4, ey + 6), fill=lip)
    elif mouth == 1:                            # a straight face
        d.line([(cx - 3, ey + 7), (cx + 3, ey + 7)], fill=lip)
    elif mouth == 2:                            # a grin, teeth showing
        d.rectangle([cx - 3, ey + 6, cx + 3, ey + 8], fill=W)
        d.line([(cx - 4, ey + 6), (cx + 4, ey + 6)], fill=lip); d.line([(cx - 3, ey + 9), (cx + 3, ey + 9)], fill=lip)
        d.point((cx - 4, ey + 7), fill=lip); d.point((cx + 4, ey + 7), fill=lip)
    else:                                       # a small, one-sided smile
        d.line([(cx - 2, ey + 7), (cx + 2, ey + 7)], fill=lip)
        d.point((cx + 3, ey + 6), fill=lip)
    if 'glasses' in extras:
        for sx in (-1, 1):
            d.rectangle([cx + sx * 5 - 4, ey - 4, cx + sx * 5 + 4, ey + 4], outline=G)
        d.line([(cx - 1, ey), (cx + 1, ey)], fill=G)
    if 'beard' in extras:
        d.pieslice([cx - rx, cy - 2, cx + rx, cy + ry + 3], 10, 170, fill=H)
        d.pieslice([cx - rx + 3, cy + 1, cx + rx - 3, cy + ry + 1], 10, 170, fill=HL)
        d.line([(cx - 3, ey + 7), (cx + 3, ey + 7)], fill=HD)
    if 'mask' in extras:
        d.rectangle([cx - rx + 1, ey + 3, cx + rx - 1, cy + ry - 1], fill=T)
        d.line([(cx - rx + 1, ey + 3), (cx + rx - 1, ey + 3)], fill=TL)
        d.line([(cx - rx + 2, ey + 6), (cx + rx - 2, ey + 6)], fill=TD)
    # ---- the hair, by how it is cut (under a hat only the sides show)
    hatted = head not in ('none', 'band', 'visor', 'hood')
    top = cy - ry
    if hair != 'none' and head != 'hood':
        if not hatted:
            if hair == 'spiky':
                for i in range(6):
                    x0 = cx - rx - 1 + i * 4
                    d.polygon([(x0, top + 6), (x0 + 2, top - 6 + (i % 2) * 2), (x0 + 5, top + 6)], fill=H)
                    d.line([(x0 + 1, top + 4), (x0 + 2, top - 4 + (i % 2) * 2)], fill=HL)
            elif hair == 'mohawk':
                d.polygon([(cx - 3, top + 4), (cx - 2, top - 9), (cx + 2, top - 9), (cx + 3, top + 4)], fill=H)
                d.line([(cx - 1, top + 2), (cx - 1, top - 8)], fill=HL); d.line([(cx + 2, top + 2), (cx + 2, top - 8)], fill=HD)
            elif hair == 'curly':
                for i in range(7):
                    bx = cx - rx - 1 + i * 4
                    d.ellipse([bx - 3, top - 5 + (i % 2), bx + 4, top + 5 + (i % 2)], fill=H)
                    d.point((bx, top - 3 + (i % 2)), fill=HL); d.point((bx + 1, top - 3 + (i % 2)), fill=HL)
            if hair == 'bun':
                d.ellipse([cx - 5, top - 10, cx + 5, top], fill=H)
                d.ellipse([cx - 4, top - 9, cx, top - 5], fill=HL)
            if hair != 'mohawk':
                # (the cap of hair over the brow, parted a little to one side)
                d.pieslice([cx - rx - 1, top - 3, cx + rx + 1, cy + 2], 180, 360, fill=H)
                d.polygon([(cx - rx - 1, top + 9), (cx - 3, top + 5), (cx + 1, top + 8), (cx + rx + 1, top + 5), (cx + rx + 1, top + 10), (cx - rx - 1, top + 10)], fill=H)
                d.arc([cx - rx + 1, top - 1, cx + 3, top + 12], 190, 280, fill=HL)
                d.arc([cx - rx + 2, top, cx + 2, top + 12], 190, 280, fill=HL)
                for y in range(top - 3, cy + 3):
                    for x in range(cx + rx - 2, cx + rx + 2):
                        if px[x, y] == H:
                            px[x, y] = HD
        # (hair at the sides of the face, whatever is on top)
        for sx in (-1, 1):
            d.rectangle([cx + sx * rx - (1 if sx > 0 else 0), cy - 5, cx + sx * rx + (1 if sx < 0 else 0), cy + (6 if hair in ('long', 'bob') else 1)], fill=H if sx < 0 else HD)
    # ---- what is on its head
    if head == 'band':
        d.rectangle([cx - rx, top + 5, cx + rx, top + 7], fill=A); d.line([(cx - rx, top + 5), (cx + rx, top + 5)], fill=AL)
    elif head == 'visor':
        d.rectangle([cx - rx, top + 4, cx + rx, top + 6], fill=T)
        d.polygon([(cx - rx - 2, top + 7), (cx + rx + 2, top + 7), (cx + rx - 1, top + 9), (cx - rx + 1, top + 9)], fill=TL)
    elif head in ('cap', 'hardhat', 'beanie', 'beret', 'flier', 'wide'):
        C0, C1, C2 = (AL, A, AD) if head in ('hardhat', 'beanie') else (TL, T, TD)
        d.pieslice([cx - rx - 1, top - 5, cx + rx + 1, cy + 1], 180, 360, fill=C1)
        d.arc([cx - rx + 1, top - 3, cx + 2, top + 10], 190, 275, fill=C0)
        d.arc([cx - rx + 2, top - 2, cx + 1, top + 10], 190, 275, fill=C0)
        for y in range(top - 5, cy - 4):
            for x in range(cx + rx - 3, cx + rx + 2):
                if px[x, y] == C1:
                    px[x, y] = C2
        if head == 'cap':
            d.polygon([(cx - rx - 2, top + 8), (cx + rx + 3, top + 8), (cx + rx + 1, top + 11), (cx - rx, top + 11)], fill=A)
            d.line([(cx - rx - 2, top + 8), (cx + rx + 3, top + 8)], fill=AL)
            d.rectangle([cx - 2, top, cx + 2, top + 4], fill=A)
        elif head == 'hardhat':
            d.rectangle([cx - rx - 3, top + 7, cx + rx + 3, top + 9], fill=AD)
            d.rectangle([cx - 1, top - 5, cx + 1, top + 6], fill=AL)
        elif head == 'beanie':
            d.rectangle([cx - rx - 1, top + 6, cx + rx + 1, top + 9], fill=AD)
            for x in range(cx - rx, cx + rx, 3):
                d.line([(x, top + 6), (x, top + 9)], fill=A)
            d.ellipse([cx - 2, top - 8, cx + 2, top - 4], fill=AL)
        elif head == 'beret':
            d.ellipse([cx - rx - 3, top - 5, cx + rx + 1, top + 5], fill=C1)
            d.ellipse([cx - rx - 1, top - 4, cx - 2, top], fill=C0)
            d.point((cx + 1, top - 6), fill=C2); d.point((cx + 1, top - 7), fill=C2)
        elif head == 'flier':
            d.rectangle([cx - rx, top + 5, cx + rx, top + 9], fill=C2)
            for sx in (-1, 1):
                d.ellipse([cx + sx * 5 - 4, top + 3, cx + sx * 5 + 4, top + 10], fill=G)
                d.ellipse([cx + sx * 5 - 2, top + 5, cx + sx * 5 + 2, top + 8], fill=W)
            d.rectangle([cx - rx - 1, cy - 2, cx - rx + 1, cy + 6], fill=C1); d.rectangle([cx + rx - 1, cy - 2, cx + rx + 1, cy + 6], fill=C2)
        elif head == 'wide':
            d.polygon([(cx - rx - 8, top + 8), (cx + rx + 8, top + 8), (cx + rx + 5, top + 11), (cx - rx - 5, top + 11)], fill=C1)
            d.line([(cx - rx - 8, top + 8), (cx + rx + 8, top + 8)], fill=C0)
            d.rectangle([cx - rx, top + 5, cx + rx, top + 7], fill=A)
    # ---- the dark edge
    for i in range(48):
        for k in (0, 1):
            px[i, k] = K; px[i, 47 - k] = K; px[k, i] = K; px[47 - k, i] = K
    return out


def main():
    os.makedirs(OUT, exist_ok=True)
    frames_dir, port_dir = os.path.join(ROOT, 'pokespire', 'frames'), os.path.join(ROOT, 'pokespire', 'portraits')
    os.makedirs(frames_dir, exist_ok=True)
    os.makedirs(port_dir, exist_ok=True)
    made = []
    for region, people in TRAINERS.items():
        for name, (slug, spec) in people.items():
            path = os.path.join(OUT, '%s_%s.png' % (region, slug))
            figure(**spec).save(path, optimize=True)
            made.append(path)
            # (G6: the same figure's three frames, and its portrait)
            frames_of(spec).save(os.path.join(frames_dir, '%s_%s.png' % (region, slug)), optimize=True)
            portrait_of(spec).save(os.path.join(port_dir, '%s_%s.png' % (region, slug)), optimize=True)
    print('drew %d trainers into pokespire/faces, their frames into pokespire/frames and their portraits into pokespire/portraits' % len(made))
    if '--preview' in sys.argv:
        sys.path.insert(0, HERE)
        import pixel_art
        pixel_art.preview(sys.argv[sys.argv.index('--preview') + 1], made, scale=6)


if __name__ == '__main__':
    main()
