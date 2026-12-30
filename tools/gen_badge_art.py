# gen_badge_art.py — real per-badge art for the Trainer Card badge case.
#
# Sources (the vendored sibling decomps, same checkout the map/story pipeline uses):
#   pokefirered/graphics/trainer_card/badges.png   128x16, 8 Kanto badges (16x16 each)
#   pokeemerald/graphics/trainer_card/badges.png   128x16, 8 Hoenn badges
#   pokecrystal/gfx/trainer_card/badges.png        16x176, rows 0-7 = the 8 Johto
#                                                  badge faces (rows 8+ are the shared
#                                                  spin-animation frames — unused here)
#
# IMPORTANT provenance fact: all three games store the card badges as a GRAYSCALE
# RAMP and colorize at runtime with ONE palette shared by every badge
# (FR/Em: DrawStarsAndBadgesOnCard uses palNum=3 for all 8; Crystal: every badge's
# OAM entry uses palette 0 + PREDEFPAL_CGB_BADGE). So "authentic colors" for the
# card are monochrome silver. We keep the authentic PIXELS (shape + shading ramp)
# and apply a PER-BADGE palette through the games' own White/Col1/../Black ramp
# mechanism, so each badge reads with its iconic color on the dark web card.
# The per-badge base colors below are hand-authored from the badges' official
# depictions; retune the table and re-run to restyle.
#
# UNOVA's eight are OUR OWN drawings (DRAWN below): its source keeps gym badges as Crystal does, and none of its
# pixels are used. Rows of letters, coloured by the same ramp mechanism as the rest.
#
# Output: overworld/fx/badges/<region>_<id>.png  (40 files, 16x16 RGBA, git-tracked —
# fx/ is the tracked-sprite home, NOT the offloaded overworld/data/).
# Also writes a 4x contact sheet for eyeballing to tools/data/badge_art_contact.png.
#
# Run from the repo root:  python tools/gen_badge_art.py

import os
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
REF = os.path.join(os.path.dirname(ROOT), 'Magepunk66', 'Reference')
OUT = os.path.join(ROOT, 'overworld', 'fx', 'badges')

# per-badge base colors (hand-authored; see header)
COLORS = {
    # Kanto (FireRed sheet order)
    'kanto_boulder': '9aa2ae', 'kanto_cascade': '4aa0e8', 'kanto_thunder': 'f0a838',
    'kanto_rainbow': '58bc6c', 'kanto_soul': 'ee82b0', 'kanto_marsh': 'e0c04c',
    'kanto_volcano': 'ea5c40', 'kanto_earth': '7cb84c',
    # Johto (Crystal sheet rows: zephyr,hive,plain,fog,mineral,storm,glacier,rising)
    'johto_zephyr': 'a9bcd4', 'johto_hive': 'e8685c', 'johto_plain': 'ecd452',
    'johto_fog': '9d78d0', 'johto_storm': 'eb9040', 'johto_mineral': 'b9c0c8',
    'johto_glacier': '7cccec', 'johto_rising': 'd85868',
    # Hoenn (Emerald sheet order)
    'hoenn_stone': 'b0a89c', 'hoenn_knuckle': 'd89478', 'hoenn_dynamo': 'ecc844',
    'hoenn_heat': 'e85838', 'hoenn_balance': '92aac4', 'hoenn_feather': '74b8dc',
    'hoenn_mind': 'e284c8', 'hoenn_rain': '4a7ee0',
    # Sinnoh (the Sinnoh source's sheet is drawn in full colour, 16 colours for all 8: its own palette is kept,
    # and these are only the names of the set)
    'sinnoh_coal': 'a8927c', 'sinnoh_forest': '5cb868', 'sinnoh_relic': 'a07cd4',
    'sinnoh_cobble': 'd89068', 'sinnoh_fen': '58a4e0', 'sinnoh_mine': 'b4bcc8',
    'sinnoh_icicle': '8cd4f0', 'sinnoh_beacon': 'f0c840',
}

KANTO_ORDER = ['boulder', 'cascade', 'thunder', 'rainbow', 'soul', 'marsh', 'volcano', 'earth']
HOENN_ORDER = ['stone', 'knuckle', 'dynamo', 'heat', 'balance', 'feather', 'mind', 'rain']
SINNOH_ORDER = ['coal', 'forest', 'relic', 'cobble', 'fen', 'mine', 'icicle', 'beacon']
UNOVA_ORDER = ['wave', 'spooky', 'insect', 'toxic', 'basic', 'garnish', 'jet', 'legend']
CRYSTAL_ROWS = ['zephyr', 'hive', 'plain', 'fog', 'mineral', 'storm', 'glacier', 'rising']

OUTLINE = (16, 18, 26, 255)

# UNOVA: colour, second colour, 16 rows of 16. '.' clear, 'o' outline, 1-4 the ramp of the colour from light to dark,
# 5-8 the same steps of the second one
DRAWN = {
    # a wave curling over
    'unova_wave': ('3f8fe0', 'e8f4fc', '''
................
.....ooooooo....
...oo2221113oo..
..o22333332113o.
.o2333ooooo321o.
.o233o....oo32o.
o233o.......o3o.
o233o....oo.oo..
o2334o..o66o....
o23334oo6556o...
o233334466666ooo
o223333344444433
.o2233333333333o
.o4444444444444o
..ooooooooooooo.
................'''),
    # a ghost's flame with two eyes
    'unova_spooky': ('8a62c8', 'f8d848', '''
.......o........
......o2o.......
......o22o..o...
.o...o1222oo2o..
.2o..o1223o22o..
.o2oo12233o23o..
.o2212223333o...
.o122222333333o.
o1225522355333o.
o12255o2355o34o.
o1222oo233oo34o.
o2223333333344o.
.o22333333344o..
..o333oo3344o...
...ooo..oooo....
................'''),
    # a beetle's shell seen from above
    'unova_insect': ('7cb83c', 'd85838', '''
..o........o....
...o......o.....
....oooooo......
...o665667o.....
..o56766678o....
..oooooooooo....
.o1122oo2233o...
.o1222oo2333o...
oo1252oo2653oo..
.o1222oo2333o...
.o2223oo3334o...
oo2263oo3734oo..
.o2333oo3344o...
..o333oo344o....
...oo4oo4oo.....
.....oooo.......'''),
    # a drop with a bubble in it, between two smaller ones
    'unova_toxic': ('b04cb8', 'a8e048', '''
.......oo.......
......o12o......
......o12o......
.....o1123o.....
.....o1223o.....
....o112233o....
...o11222333o...
...o12222233o...
..o1225552334o..
..o1256662334o..
..o1256762334o..
..o2226672344o..
...o22233344o...
...oo333344oo...
.....oooooo.....
................'''),
    # a plain school crest: a shield with a bar
    'unova_basic': ('b8c0cc', '4878c8', '''
................
..oooooooooooo..
..o1111111112o..
..o1555555563o..
..o1566666673o..
..o1666666773o..
..o1222222223o..
..o1222222333o..
..o1566666673o..
..o1266666734o..
...o12677734o...
...o11223334o...
....o122334o....
.....o1234o.....
......o33o......
.......oo.......'''),
    # a serving cloche with a leaf on it
    'unova_garnish': ('d8dce4', '58b848', '''
................
.....oo..oo.....
....o56oo56o....
....o667677o....
.....oo77oo.....
......o77o......
....ooo22ooo....
...o11122233o...
..o1112222333o..
.o111222233334o.
.o112222233334o.
.o122222333344o.
oooooooooooooooo
o11222222333344o
.oooooooooooooo.
................'''),
    # a wing swept back, with a jet of air
    'unova_jet': ('58b8e8', 'f0a038', '''
................
............ooo.
.........ooo12o.
.......oo11223o.
.....oo112233o..
...oo11222333o..
..o1112233oo....
.o12223333333oo.
.oooo1122333334o
..o5o112233ooo..
.o56oo12233o....
.o667oo1233o....
o6677o.o1233o...
o677o...oo23o...
.ooo......ooo...
................'''),
    # a horned dragon's face, a jewel in its jaws
    'unova_legend': ('d8a83c', '30b0a0', '''
...o........o...
...oo......oo...
...o1ooooooo2o..
..o1112222233o..
.o11oo2223oo33o.
.o1222222233334o
o122o333333o334o
o12oo5555ooo334o
o12o556677oo334o
o12o566677o.o34o
o12o667778o.o34o
o122o7788ooo334o
.o122oooo22334o.
.o122222333344o.
..oo33333444oo..
....oooooooo....'''),
}


def hx(s):
    return tuple(int(s[i:i + 2], 16) for i in (0, 2, 4))


def mix(a, b, t):
    return tuple(round(a[i] + (b[i] - a[i]) * t) for i in range(3))


def ramp(base):
    """White->Col..->Black ramp, the games' own badge-palette shape."""
    w = (255, 255, 255)
    return {
        'c1': mix(w, base, 0.30),           # highlight
        'c2': mix(w, base, 0.62),           # light
        'c3': base,                          # body
        'c4': mix(base, (0, 0, 0), 0.35),   # shade
    }


def emit(img, path):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    img.save(path)


def gba_badge(sheet, i, base):
    """16x16 slice; palette indices 0=bg, 1..4 light->dark ramp, 15=outline."""
    tile = sheet.crop((i * 16, 0, i * 16 + 16, 16))
    r = ramp(base)
    lut = {1: r['c1'], 2: r['c2'], 3: r['c3'], 4: r['c4'], 15: OUTLINE[:3]}
    out = Image.new('RGBA', (16, 16), (0, 0, 0, 0))
    seen = set()
    for y in range(16):
        for x in range(16):
            p = tile.getpixel((x, y))
            seen.add(p)
            if p == 0:
                continue
            if p not in lut:
                raise SystemExit(f'unexpected palette index {p} in GBA badge {i}')
            out.putpixel((x, y), (*lut[p], 255))
    if seen == {0}:
        raise SystemExit(f'GBA badge slice {i} is empty')
    return out


def own_badge(sheet, i):
    """16x16 slice in the sheet's own colours; palette index 0 is the background."""
    tile = sheet.crop((i * 16, 0, i * 16 + 16, 16))
    pal = sheet.getpalette()
    out = Image.new('RGBA', (16, 16), (0, 0, 0, 0))
    for y in range(16):
        for x in range(16):
            p = tile.getpixel((x, y))
            if p:
                out.putpixel((x, y), (pal[p * 3], pal[p * 3 + 1], pal[p * 3 + 2], 255))
    return out


def gb_badge(sheet, row, base):
    """16x16 row; gray levels 255=transparent(color 0), 170/85 ramp, 0=outline."""
    tile = sheet.crop((0, row * 16, 16, row * 16 + 16))
    r = ramp(base)
    lut = {170: r['c2'], 85: r['c4'], 0: OUTLINE[:3]}
    out = Image.new('RGBA', (16, 16), (0, 0, 0, 0))
    seen = set()
    for y in range(16):
        for x in range(16):
            p = tile.getpixel((x, y))
            seen.add(p)
            if p == 255:
                continue
            if p not in lut:
                raise SystemExit(f'unexpected gray level {p} in GB badge row {row}')
            out.putpixel((x, y), (*lut[p], 255))
    if seen == {255}:
        raise SystemExit(f'GB badge row {row} is empty')
    return out


def drawn_badge(base, second, rows):
    a, b = ramp(hx(base)), ramp(hx(second))
    lut = {'o': OUTLINE[:3], **{str(i): a[f'c{i}'] for i in range(1, 5)}, **{str(i + 4): b[f'c{i}'] for i in range(1, 5)}}
    rows = rows.split()
    assert len(rows) == 16 and all(len(r) == 16 for r in rows), [len(r) for r in rows]
    out = Image.new('RGBA', (16, 16), (0, 0, 0, 0))
    for y, row in enumerate(rows):
        for x, ch in enumerate(row):
            if ch != '.':
                out.putpixel((x, y), (*lut[ch], 255))
    return out


def main():
    fr = Image.open(os.path.join(REF, 'pokefirered', 'graphics', 'trainer_card', 'badges.png'))
    em = Image.open(os.path.join(REF, 'pokeemerald', 'graphics', 'trainer_card', 'badges.png'))
    cr = Image.open(os.path.join(REF, 'pokecrystal', 'gfx', 'trainer_card', 'badges.png')).convert('L')
    assert fr.size == (128, 16) and em.size == (128, 16), 'GBA badge sheet shape changed'
    assert cr.size == (16, 176), 'Crystal badge sheet shape changed'

    made = {}
    for i, bid in enumerate(KANTO_ORDER):
        made[f'kanto_{bid}'] = gba_badge(fr, i, hx(COLORS[f'kanto_{bid}']))
    for i, bid in enumerate(HOENN_ORDER):
        made[f'hoenn_{bid}'] = gba_badge(em, i, hx(COLORS[f'hoenn_{bid}']))
    for row, bid in enumerate(CRYSTAL_ROWS):
        made[f'johto_{bid}'] = gb_badge(cr, row, hx(COLORS[f'johto_{bid}']))
    sn_path = os.path.join(REF, 'sinnoh-pokeemerald-expansion', 'graphics', 'trainer_card', 'badges.png')
    if os.path.isfile(sn_path):
        sn = Image.open(sn_path)
        assert sn.size == (128, 16), 'Sinnoh badge sheet shape changed'
        for i, bid in enumerate(SINNOH_ORDER):
            made[f'sinnoh_{bid}'] = own_badge(sn, i)
    else:   # (no Sinnoh checkout: keep the committed sprites)
        for bid in SINNOH_ORDER:
            made[f'sinnoh_{bid}'] = Image.open(os.path.join(OUT, f'sinnoh_{bid}.png')).convert('RGBA')

    assert set(made) == set(COLORS), 'badge set drifted from the color table'
    for name, art in DRAWN.items():
        made[name] = drawn_badge(*art)
    for name, img in made.items():
        emit(img, os.path.join(OUT, name + '.png'))

    # 4x contact sheet on the card blue, one row per region, for eyeballing
    order = ([f'kanto_{b}' for b in KANTO_ORDER]
             + [f'johto_{b}' for b in ['zephyr', 'hive', 'plain', 'fog', 'storm', 'mineral', 'glacier', 'rising']]
             + [f'hoenn_{b}' for b in HOENN_ORDER]
             + [f'sinnoh_{b}' for b in SINNOH_ORDER]
             + [f'unova_{b}' for b in UNOVA_ORDER])
    assert set(order) == set(made), 'the contact sheet misses a badge'
    S, PAD = 64, 8
    sheet = Image.new('RGBA', (8 * (S + PAD) + PAD, (len(order) // 8) * (S + PAD) + PAD), (30, 54, 92, 255))
    for n, name in enumerate(order):
        big = made[name].resize((S, S), Image.NEAREST)
        x, y = (n % 8) * (S + PAD) + PAD, (n // 8) * (S + PAD) + PAD
        sheet.alpha_composite(big, (x, y))
    contact = os.path.join(HERE, 'data', 'badge_art_contact.png')
    emit(sheet, contact)
    print(f'wrote {len(made)} badges to {OUT}')
    print(f'contact sheet: {contact}')


if __name__ == '__main__':
    main()
