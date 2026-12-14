"""Pokespire: ORIGINAL sprites for the trainers the games here have no sprite of (.claude/skills/pixel-art/SKILL.md).

  python tools/pokespire_gen_trainers.py [--preview <out.png>]

Writes pokespire/faces/<region>_<name>.png: one 16 x 32 frame each, facing you, clear behind.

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


def figure(skin, hair, hair_col, head, top_col, wear, bottom_col, extras=(), accent='#ffd54a', shoes='#6a4a31'):
    A, a, d = ramp(hair_col)
    T, t, u = ramp(top_col)
    _, B, b = ramp(bottom_col)
    _, y, Y = ramp(accent)
    pal = dict(SKIN[skin], A=A, a=a, d=d, T=T, t=t, u=u, B=B, b=b, y=y, Y=Y, x=shoes, K='#000000', W='#ffffff', w='#a8b0c0')
    # (under a hat or a hood the hair is only what shows at the sides: its top rows are dropped)
    hair_rows = HAIR[hair] if head in ('none', 'band') else [E if i < 17 else r for i, r in enumerate(HAIR[hair])]
    layers = [BODY, WEAR[wear]] + [EXTRA[e] for e in extras if e not in ('glasses', 'beard', 'mask')] + [hair_rows] + [EXTRA[e] for e in extras if e in ('glasses', 'beard', 'mask')] + [HEAD[head]]
    im = Image.new('RGBA', (16, 32), (0, 0, 0, 0))
    px = im.load()
    for rows in layers:
        for y_, row in enumerate(rows):
            for x_, ch in enumerate(row):
                if ch != '.':
                    c = pal[ch]
                    px[x_, y_] = tuple(int(c[i:i + 2], 16) for i in (1, 3, 5)) + (255,)
    return im


# ---- who is who. Each is OUR OWN figure for the job and type; the note says what the look is.
TRAINERS = {
    'unova': {
        # (name in the campaign's data: file, figure)
        'Cilan': ('cilan', dict(skin='tan', hair='short', hair_col='#6a4428', head='wide', top_col='#5aa846', wear='plain', bottom_col='#7a6a4a', extras=('apron',), accent='#c8a050')),            # a gardener in a straw hat
        'Lenora': ('lenora', dict(skin='fair', hair='bun', hair_col='#9aa0aa', head='none', top_col='#d8c8a0', wear='coat', bottom_col='#6a5a4a', extras=('glasses',))),                             # a curator: grey bun, glasses, cream coat
        'Burgh': ('burgh', dict(skin='deep', hair='short', hair_col='#28242c', head='beret', top_col='#e07830', wear='plain', bottom_col='#4a5a3a', extras=('stripe',), accent='#b8d848')),          # a painter in an orange beret
        'Elesa': ('elesa', dict(skin='tan', hair='spiky', hair_col='#c8402c', head='none', top_col='#3068c8', wear='plain', bottom_col='#28303c', extras=('bolt',), accent='#ffe040')),             # red spiky hair, a blue jacket with a bolt
        'Clay': ('clay', dict(skin='fair', hair='short', hair_col='#b0b0b0', head='hardhat', top_col='#e08030', wear='plain', bottom_col='#5a4a3a', extras=('beard',), accent='#f0c830')),            # a site foreman: hard hat, grey beard
        'Skyla': ('skyla', dict(skin='deep', hair='bob', hair_col='#28242c', head='flier', top_col='#b08858', wear='coat', bottom_col='#4a4038', extras=('scarf',))),                                # a flier: leather cap and goggles, a white scarf
        'Brycen': ('brycen', dict(skin='fair', hair='none', hair_col='#ffffff', head='hood', top_col='#a8d8f0', wear='coat', bottom_col='#3a5a7a', extras=('belt',), accent='#f0f8ff')),             # a white-blue parka, hood up
        'Drayden': ('drayden', dict(skin='tan', hair='long', hair_col='#4a2a6a', head='none', top_col='#a02830', wear='robe', bottom_col='#501418', extras=('star',), accent='#f0c040')),            # long violet hair, a red robe
        'Shauntal': ('shauntal', dict(skin='fair', hair='none', hair_col='#000000', head='hood', top_col='#5a4a78', wear='robe', bottom_col='#2a2038', extras=('belt',), accent='#b8a8e0')),         # a dusk-violet hooded robe
        'Marshal': ('marshal', dict(skin='fair', hair='short', hair_col='#28242c', head='band', top_col='#f0ece0', wear='plain', bottom_col='#e0dccc', extras=('vee', 'belt'), accent='#c83030')),   # a white gi, a red belt and headband
        'Grimsley': ('grimsley', dict(skin='fair', hair='long', hair_col='#c8ccd8', head='wide', top_col='#3a3440', wear='coat', bottom_col='#28242c', extras=(), accent='#903040')),               # silver hair under a wide dark hat
        'Caitlin': ('caitlin', dict(skin='deep', hair='bob', hair_col='#30a8a0', head='none', top_col='#4a3a90', wear='robe', bottom_col='#2a2058', extras=('star',), accent='#f0d870')),            # a teal bob, an indigo robe with a star
        'Alder': ('alder', dict(skin='tan', hair='short', hair_col='#a8a8a8', head='cap', top_col='#b89860', wear='coat', bottom_col='#5a5040', extras=('beard',), accent='#3a8a4a')),               # an old traveller: green cap, grey beard, long coat
        'Cheren': ('cheren', dict(skin='fair', hair='spiky', hair_col='#8a5a30', head='none', top_col='#c83838', wear='plain', bottom_col='#3a4a6a', extras=('open',))),                             # brown spiky hair, a red jacket worn open
        'Team Plasma': ('plasma', dict(skin='tan', hair='short', hair_col='#28242c', head='cap', top_col='#7a2838', wear='plain', bottom_col='#3a3438', extras=('mask', 'stripe'), accent='#e8e0d0')),  # a grunt: maroon cap and mask
        'Ghetsis': ('ghetsis', dict(skin='fair', hair='short', hair_col='#8a8e98', head='none', top_col='#28305a', wear='coat', bottom_col='#1c2038', extras=('tie',), accent='#e8c040')),           # slicked grey hair, a navy coat, a gold tie
    },
}


def main():
    os.makedirs(OUT, exist_ok=True)
    made = []
    for region, people in TRAINERS.items():
        for name, (slug, spec) in people.items():
            path = os.path.join(OUT, '%s_%s.png' % (region, slug))
            figure(**spec).save(path, optimize=True)
            made.append(path)
    print('drew %d trainers into pokespire/faces' % len(made))
    if '--preview' in sys.argv:
        sys.path.insert(0, HERE)
        import pixel_art
        pixel_art.preview(sys.argv[sys.argv.index('--preview') + 1], made, scale=6)


if __name__ == '__main__':
    main()
