"""Pictures to look at: a map, a map beside a real one, a crop with every tile's number, a numbered sheet of a tileset."""
from PIL import Image, ImageDraw, ImageFont

import gamedata

FAIL, LOOK, GAP = (255, 40, 40), (255, 220, 0), (255, 0, 255)
SPRITES = {'cut': 'cuttable_tree', 'boulder': 'pushable_boulder', 'smash': 'breakable_rock'}
MARKS = {'person': 'yellow', 'trainer': 'red', 'item': 'magenta', 'berry': 'cyan', 'story': 'orange'}


def fit(im, side=1550):
    s = min(1, side / max(im.size))
    return im if s == 1 else im.resize((max(1, int(im.width * s)), max(1, int(im.height * s))), Image.LANCZOS)


def ring(im, places, colour):
    """a ring round each (x, y) in tiles"""
    d = ImageDraw.Draw(im)
    for x, y in places:
        d.ellipse((x * 16 - 6, y * 16 - 6, x * 16 + 21, y * 16 + 21), outline='black', width=4)
        d.ellipse((x * 16 - 5, y * 16 - 5, x * 16 + 20, y * 16 + 20), outline=colour, width=2)
    return im


def _sprite(kind, game):
    """the game's own picture of what a field move clears, 16x16, or None"""
    for name in (SPRITES[kind] + '_frlg', SPRITES[kind]) if game == 'firered' else (SPRITES[kind],):
        path = gamedata.find('people/%s.png' % name)
        if path:
            with Image.open(path) as im:
                im = im.convert('RGBA')
            return im.crop((0, 0, min(im.size), min(im.size))).resize((16, 16), Image.NEAREST)


def _berry_bush():
    """the game draws its berry trees by hand; this one is only for the picture"""
    im = Image.new('RGBA', (16, 20))
    d = ImageDraw.Draw(im)
    d.ellipse((2, 15, 13, 19), fill=(110, 78, 46), outline=(70, 48, 30))
    d.rectangle((7, 11, 8, 16), fill=(120, 84, 50))
    d.ellipse((1, 0, 14, 12), fill=(64, 152, 72), outline=(28, 84, 44))
    for x, y in ((4, 3), (10, 2), (7, 6), (3, 8), (11, 8)):
        d.rectangle((x, y, x + 1, y + 1), fill=(232, 72, 88))
    return im


def dots(im, things, game='emerald'):
    """people, trainers and items as dots, {kind: [(x, y, ..)]}; CUT trees, boulders and berry trees as they look in the game"""
    d = ImageDraw.Draw(im)
    bush = _berry_bush() if things.get('berry') else None
    for p in things.get('berry', []):
        im.paste(bush, (p[0] * 16, p[1] * 16 - 4), bush)
    for kind, colour in MARKS.items():
        for p in things.get(kind, []) if kind != 'berry' else ():
            x, y = p[0] * 16, p[1] * 16
            d.ellipse((x + 3, y + 3, x + 12, y + 12), fill=colour, outline='black')
    for kind, colour, letter in (('cut', (40, 200, 60), 'C'), ('smash', (190, 140, 90), 'R'), ('boulder', (150, 150, 160), 'B')):
        own = _sprite(kind, game) if things.get(kind) else None
        for p in things.get(kind, []):         # what stands in the way until a move clears it
            x, y = p[0] * 16, p[1] * 16
            if own:
                im.paste(own, (x, y), own)
                d.rectangle((x, y, x + 15, y + 15), outline=colour)
                continue
            d.rectangle((x + 1, y + 1, x + 14, y + 14), fill=colour, outline='black')
            d.text((x + 5, y + 2), letter, fill='black')
    return im


def windows(m, things, places, across=3, size=(15, 10)):
    """what the game's screen shows from each place (x, y), in one picture: the whole shows the shape, these show the dull screens"""
    w, h = size[0] * 16, size[1] * 16
    whole = dots(m.draw(), things, m.game)
    out = Image.new('RGB', (across * (w + 6), -(-len(places) // across) * (h + 20)), (30, 30, 30))
    d = ImageDraw.Draw(out)
    for k, (x, y) in enumerate(places):
        x0, y0 = min(max(0, x - size[0] // 2), max(0, m.w - size[0])), min(max(0, y - size[1] // 2), max(0, m.h - size[1]))
        ox, oy = k % across * (w + 6), k // across * (h + 20)
        d.text((ox + 2, oy + 3), '%d,%d' % (x, y), fill='white')
        out.paste(whole.crop((x0 * 16, y0 * 16, min(whole.width, (x0 + size[0]) * 16), min(whole.height, (y0 + size[1]) * 16))), (ox, oy + 18))
    return out


def beside(a, b):
    """two pictures at one scale: one above the other when they are wide, else side by side"""
    if a.width + b.width > a.height + b.height:
        im = Image.new('RGB', (max(a.width, b.width), a.height + b.height + 8), GAP)
        im.paste(a, (0, 0)), im.paste(b, (0, a.height + 8))
    else:
        im = Image.new('RGB', (a.width + b.width + 8, max(a.height, b.height)), GAP)
        im.paste(a, (0, 0)), im.paste(b, (a.width + 8, 0))
    return im


def numbered(m, x0=0, y0=0, x1=None, y1=None):
    """a crop at three times its size, each tile with its number (red when it blocks) and its elevation"""
    x1, y1 = min(m.w, x1 or m.w), min(m.h, y1 or m.h)
    im = m.draw(x0, y0, x1, y1)
    im = im.resize((im.width * 3, im.height * 3), Image.NEAREST)
    d, f = ImageDraw.Draw(im), ImageFont.load_default(13)
    for y in range(y0, y1):
        for x in range(x0, x1):
            px, py = (x - x0) * 48 + 4, (y - y0) * 48 + 4
            d.text((px, py), str(m.id(x, y)), font=f, fill='white', stroke_width=2, stroke_fill='darkred' if m.solid(x, y) else 'black')
            d.text((px, py + 24), 'e%d' % m.elevation(x, y), font=f, fill='yellow', stroke_width=1, stroke_fill='black')
    return im


def sheet(primary, secondary, game, second=False, first=None, last=None):
    """a tileset's tiles, 16 to a row, each with its number and its behaviour in hex"""
    t = gamedata.tiles(primary, secondary, game)
    a = first if first is not None else t.split if second else 0
    b = last if last is not None else len(t) if second else t.split
    n, cell = 16, 48
    im = Image.new('RGB', (n * cell + 8, ((b - a + n - 1) // n) * cell + 4), 'white')
    d, f = ImageDraw.Draw(im), ImageFont.load_default(10)
    for i in range(a, b):
        x, y = 4 + (i - a) % n * cell, (i - a) // n * cell
        im.paste(t.picture(i).resize((36, 36), 0), (x, y + 11))
        be = t.behavior(i)
        d.text((x, y - 1), '%d%s' % (i, (':%x' % be) if be else ''), fill='red' if be else 'black', font=f)
    return im


def legend(sheet, colour=None, across=6):
    """a patch of every letter on the plain ground, laid by the kit itself, with the letter beside it"""
    import heights
    import learn
    from lay import NONE, Board, lay
    t = gamedata.tiles(sheet.dress, sheet.secondary, sheet.game)
    names = sorted(c for c in sheet.letters if c != '.')
    wide, high = 9, 8
    out = Image.new('RGB', (across * (wide * 16 + 8), -(-len(names) // across) * (high * 16 + 20)), (30, 30, 30))
    d = ImageDraw.Draw(out)
    for k, c in enumerate(names):
        g = [['.'] * wide for _ in range(high)]
        line = 'ledge' in sheet.letters[c]
        for y in range(2, 6 if not line or c in '<>' else 3):
            for x in range(2, 7 if c != 'T' and not (line and c in '<>') else 6 if c == 'T' else 3):
                g[y][x] = c
        board = Board(sheet, g, heights.fill(g, [[None] * wide for _ in range(high)], sheet.rocks, 2, walls=sheet.walls))
        ids = lay(board, learn.load(sheet.game, sheet.primary)[0])
        ox, oy = k % across * (wide * 16 + 8), k // across * (high * 16 + 20)
        d.text((ox + 4, oy + 3), '%s   %s' % (c, sheet.letters[c].get('name', '')), fill=(255, 255, 255))
        for y in range(high):
            for x in range(wide):
                if ids[y][x] != NONE:
                    out.paste(t.picture(ids[y][x]), (ox + x * 16, oy + 18 + y * 16))
    return fit(out)
