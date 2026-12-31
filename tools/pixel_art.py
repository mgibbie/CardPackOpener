"""Pixel art for the site's games, in the style of the overworld's own people (.claude/skills/pixel-art/SKILL.md).

  python tools/pixel_art.py study   <sheet.png> [frame]         print one frame as a spec (palette + grid) to learn from
  python tools/pixel_art.py make    <spec.txt> <out.png>        build a sprite (one frame, or a sheet of frames) from a spec
  python tools/pixel_art.py check   <png> [more.png ...]        hold a sprite to the house style; exit 1 on a failure
  python tools/pixel_art.py preview <out.png> <png> [more ...]  draw sprites large, on grass and on the dark UI, beside the
                                                                game's own people, to LOOK at before anything is committed
  python tools/pixel_art.py texture <png> [more ...]            count the noise in a tile, a ground or a background, beside the real maps'
  python tools/pixel_art.py repeat  <out.png> <tile.png> [...]  lay a tile (or its variants, mixed) over a field: colour, grey, true size
  python tools/pixel_art.py film    <out.png|out.gif> <strip.png> <2,3,4,...>   an effect's frames on grass and dark, or playing; the
                                                                times are in 1/60 s, one for each square frame. Exit 1 on a failure

A spec is text:

    # a comment
    size 16 32            (the frame; 16 32 when left out)
    . = clear             (always)
    K = #000000           (one line for each colour: a single character, then its hex)
    s = #f8d0a8
    frame                 (then the frame's rows, one line each, one character for each pixel)
    ......KKKK......
    ...
    frame                 (more frames make a sheet, left to right)

Only original art is made with this: never a likeness of an existing character.
"""
import os
import sys
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
PEOPLE = os.path.join(ROOT, 'overworld', 'data', 'people')
MAX_COLOURS = 15          # (a GBA sprite palette: 16, one of them clear)
REFS = ['youngster', 'lass', 'hiker', 'sinnoh_ace_trainer_m']   # (the company a new sprite is looked at in)
CHARS = '.KkWwSsRrGgBbYyOoPpNnTtMmCcLlAaDdEeFfHhIiJjQqUuVvXxZz0123456789'


def die(msg):
    sys.exit('pixel_art: ' + msg)


def pixels(im):
    """Every pixel in order. (Pillow 14 drops getdata.)"""
    return im.get_flattened_data() if hasattr(im, 'get_flattened_data') else im.getdata()


def frames_of(im, fw=16, fh=32):
    if im.height % fh or im.width % fw:
        die('%dx%d is not a sheet of %dx%d frames' % (im.width, im.height, fw, fh))
    return [im.crop((x, y, x + fw, y + fh)) for y in range(0, im.height, fh) for x in range(0, im.width, fw)]


def load(path):
    """An image as RGBA with what a page would show: palette colour 0 is NOT made clear here (a page does not)."""
    return Image.open(path).convert('RGBA')


# ---------------------------------------------------------------- study
def study(path, n=0):
    fr = frames_of(load(path))
    if n >= len(fr):
        die('%s has %d frames' % (path, len(fr)))
    px = fr[n].load()
    cols = {}
    for y in range(32):
        for x in range(16):
            p = px[x, y]
            if p[3] and p[:3] not in cols:
                cols[p[:3]] = None
    order = sorted(cols, key=sum)   # (dark to light: the outline first)
    if len(order) > len(CHARS) - 1:
        die('too many colours to print')
    for c, ch in zip(order, CHARS[1:]):
        cols[c] = ch
    print('# %s, frame %d of %d' % (os.path.basename(path), n, len(fr)))
    print('size 16 32')
    print('. = clear')
    for c in order:
        print('%s = #%02x%02x%02x' % ((cols[c],) + c))
    print('frame')
    for y in range(32):
        print(''.join(cols[px[x, y][:3]] if px[x, y][3] else '.' for x in range(16)))


# ---------------------------------------------------------------- make
def parse(path):
    w, h, pal, frames, cur = 16, 32, {}, [], None
    for ln, raw in enumerate(open(path, encoding='utf-8').read().split('\n'), 1):
        line = raw.rstrip()
        if cur is None or len(cur) == h:
            s = line.strip()
            if not s or s.startswith('#'):
                continue
            if s.startswith('size '):
                w, h = (int(v) for v in s.split()[1:3])
            elif s == 'frame':
                cur = []
                frames.append(cur)
            elif len(s) >= 3 and s[1:].lstrip().startswith('='):
                ch, val = s[0], s.split('=', 1)[1].strip()
                if ch == '.':
                    continue
                if len(val) != 7 or val[0] != '#':
                    die('%s line %d: a colour is #rrggbb' % (path, ln))
                pal[ch] = tuple(int(val[i:i + 2], 16) for i in (1, 3, 5))
            else:
                die('%s line %d: not understood: %s' % (path, ln, s[:30]))
        else:
            if len(line) != w:
                die('%s line %d: a row is %d wide, this is %d' % (path, ln, w, len(line)))
            for ch in line:
                if ch != '.' and ch not in pal:
                    die('%s line %d: "%s" is not in the palette' % (path, ln, ch))
            cur.append(line)
    if not frames or any(len(f) != h for f in frames):
        die('%s: every frame needs %d rows' % (path, h))
    return w, h, pal, frames


def make(spec, out):
    w, h, pal, frames = parse(spec)
    if len(pal) > MAX_COLOURS:
        die('%d colours: a sprite has %d at most' % (len(pal), MAX_COLOURS))
    keys = list(pal)
    im = Image.new('P', (w * len(frames), h), 0)
    flat = [255, 0, 255]   # (index 0 is clear; magenta so a tool that ignores the clear shows the mistake)
    for k in keys:
        flat += list(pal[k])
    im.putpalette(flat + [0] * (768 - len(flat)))
    px = im.load()
    for i, f in enumerate(frames):
        for y, row in enumerate(f):
            for x, ch in enumerate(row):
                px[i * w + x, y] = 0 if ch == '.' else keys.index(ch) + 1
    os.makedirs(os.path.dirname(os.path.abspath(out)), exist_ok=True)
    im.save(out, transparency=0, optimize=True)
    print('wrote %s (%d frame%s, %d colours)' % (out, len(frames), '' if len(frames) == 1 else 's', len(pal)))


# ---------------------------------------------------------------- check
def check_one(path):
    """The house style, as failures (must fix) and notes (look again)."""
    fails, notes = [], []
    raw = Image.open(path)
    if raw.height != 32 or raw.width % 16:
        return ['%dx%d: a person is a sheet of 16 x 32 frames' % raw.size], notes
    im = raw.convert('RGBA')
    if not any(p[3] == 0 for p in pixels(im)):
        fails.append('no clear background: a page would show it on a box')
    if any(0 < p[3] < 255 for p in pixels(im)):
        fails.append('soft edges: every pixel is fully there or fully clear')
    cols = set(p[:3] for p in pixels(im) if p[3])
    if len(cols) > MAX_COLOURS:
        fails.append('%d colours: %d at most' % (len(cols), MAX_COLOURS))
    elif len(cols) < 6:
        notes.append('only %d colours: the game\'s people have 6 to 16 (about 12)' % len(cols))
    dark = min(cols, key=sum) if cols else (255, 255, 255)
    if sum(dark) > 60:
        notes.append('the darkest colour is #%02x%02x%02x: nine in ten of the game\'s people have black (eyes, feet, the sides)' % dark)
    for i, f in enumerate(frames_of(im)):
        px, bb = f.load(), f.getbbox()
        if not bb:
            fails.append('frame %d is empty' % i)
            continue
        solid = lambda x, y: 0 <= x < 16 and 0 <= y < 32 and px[x, y][3] > 0
        if bb[3] < 31:
            fails.append('frame %d: the feet stop at row %d; they stand on row 30 or 31' % (i, bb[3] - 1))
        if i == 0 and 0 < bb[1] < 8:
            notes.append('frame %d: the head starts at row %d; the game\'s people start at about row 10 to 12' % (i, bb[1]))
        if i == 0 and bb[1] > 14:
            notes.append('frame %d: the figure is only %d rows tall; the game\'s are about 20' % (i, bb[3] - bb[1]))
        lone = [(x, y) for y in range(32) for x in range(16) if solid(x, y) and not any(solid(x + dx, y + dy) for dx in (-1, 0, 1) for dy in (-1, 0, 1) if dx or dy)]
        if lone:
            fails.append('frame %d: stray pixels at %s' % (i, lone[:4]))
        # (the edge: a pixel that touches the clear. The game's people are edged in the DARK SHADE of what is under the
        #  edge (dark brown round hair, dark blue round a coat), black only low down; an edge in a light colour is a hole.)
        edge = [(x, y) for y in range(32) for x in range(16) if solid(x, y) and not all(solid(x + dx, y + dy) for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)))]
        light = [p for p in edge if sum(px[p][:3]) > 600]
        if edge and len(light) / len(edge) > 0.15:
            notes.append('frame %d: %d%% of the edge is a light colour; edge each part in its own dark shade' % (i, round(100 * len(light) / len(edge))))
        if edge and len(set(px[p][:3] for p in edge)) == 1 and len(cols) > 4:
            notes.append('frame %d: the whole edge is one colour; the game edges each part in its own dark shade, black only at the feet and sides' % i)
        left = sum(1 for y in range(32) for x in range(8) if solid(x, y))
        right = sum(1 for y in range(32) for x in range(8, 16) if solid(x, y))
        if i == 0 and abs(left - right) > 12:
            notes.append('frame 0 leans (%d pixels left of the middle, %d right): the first frame faces you, centred' % (left, right))
    return fails, notes


def check(paths):
    bad = 0
    for p in paths:
        fails, notes = check_one(p)
        print(('FAIL ' if fails else 'ok   ') + p)
        for f in fails:
            print('   must fix: ' + f)
        for n in notes:
            print('   look again: ' + n)
        bad += bool(fails)
    return 1 if bad else 0


# ---------------------------------------------------------------- preview
def preview(out, paths, scale=8):
    """First frames, large: the new ones beside the game's own, on grass and on the dark UI the pages use."""
    refs = [os.path.join(PEOPLE, r + '.png') for r in REFS if os.path.exists(os.path.join(PEOPLE, r + '.png'))]
    row = [frames_of(load(p))[0] for p in list(paths) + refs]
    cell, gap = 16 * scale, scale * 2
    W = gap + len(row) * (cell + gap)
    sheet = Image.new('RGBA', (W, 2 * (32 * scale + 2 * gap)), (0, 0, 0, 255))
    for band, bg in enumerate([(120, 200, 112, 255), (26, 34, 44, 255)]):
        y0 = band * (32 * scale + 2 * gap)
        sheet.paste(Image.new('RGBA', (W, 32 * scale + 2 * gap), bg), (0, y0))
        for i, f in enumerate(row):
            big = f.resize((cell, 32 * scale), Image.NEAREST)
            sheet.paste(big, (gap + i * (cell + gap), y0 + gap), big)
        # (a line between the new and the game's own)
        x = gap + len(paths) * (cell + gap) - gap // 2
        sheet.paste(Image.new('RGBA', (2, 32 * scale + 2 * gap), (255, 255, 255, 255)), (x, y0))
    # (and at the size a page really shows them, 2x, in the corner)
    for i, f in enumerate(row):
        small = f.resize((32, 64), Image.NEAREST)
        sheet.paste(small, (gap + i * (cell + gap), sheet.height - 64 - 4), small)
    os.makedirs(os.path.dirname(os.path.abspath(out)), exist_ok=True)
    sheet.save(out)
    print('wrote %s: %d new (left of the line), %d of the game\'s own' % (out, len(paths), len(refs)))


# ---------------------------------------------------------------- tiles, backgrounds, effects (.claude/skills/pixel-art/scenery.md)
# measured 2026-12-31 on the overworld's own maps: the commonest walkable tile of 256 of them, laid 3 x 3, and the middle screen
# (240 x 160) of 236. 10th percentile, median, 90th.
GROUND = {'lone': (0, 1.2, 7.8), 'turn': (12, 27, 58), 'colours': (2, 3, 4), 'top': (55, 82, 92)}
SCREEN = {'lone': (.8, 1.6, 4.9), 'turn': (20, 34, 48), 'colours': (6, 21, 42), 'top': (24, 41, 59)}


def noise_of(im):
    """lone: % of pixels with no neighbour of their own colour (of 8). turn: % of steps to the right that change colour.
    top: % of the picture in its commonest colour."""
    im = im.convert('RGBA')
    w, h, d = im.width, im.height, list(pixels(im))
    px = lambda x, y: d[y * w + x] if 0 <= x < w and 0 <= y < h else None
    lone = sum(not any(px(x + a, y + b) == d[y * w + x] for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1), (1, 1), (-1, -1), (1, -1), (-1, 1)))
               for y in range(h) for x in range(w))
    turn = sum(d[y * w + x] != d[y * w + x + 1] for y in range(h) for x in range(w - 1))
    count = {}
    for c in d:
        count[c] = count.get(c, 0) + 1
    return {'lone': 100 * lone / len(d), 'turn': 100 * turn / max(1, h * (w - 1)), 'colours': len(count), 'top': 100 * max(count.values()) / len(d)}


def texture(paths):
    for p in paths:
        im = load(p)
        if im.width * im.height > 400000:
            die('%s is %dx%d: give it at its own size, one pixel for a pixel' % (p, im.width, im.height))
        tile = im.width <= 32 and im.height <= 32
        if tile:                               # (a tile is measured as it lies: beside itself)
            t, im = im, Image.new('RGBA', (im.width * 3, im.height * 3))
            for i in range(9):
                im.paste(t, (i % 3 * t.width, i // 3 * t.height))
        m, real = noise_of(im), GROUND if tile else SCREEN
        print('%s (%s)' % (p, 'one ground tile, laid 3 x 3' if tile else 'a scene'))
        for k, what in (('lone', '% lone pixels'), ('turn', '% colour changes along a row'), ('colours', 'colours'), ('top', '% in the commonest colour')):
            lo, mid, hi = real[k]
            print('   %5.1f %-30s real maps %g / %g / %g%s' % (m[k], what, lo, mid, hi, '' if lo <= m[k] <= hi else '   <- ' + ('above' if m[k] > hi else 'below')))
        if m['lone'] > real['lone'][2] or m['turn'] > real['turn'][2]:
            print('   look again: noise. Draw clusters, not a shade for each pixel')
        if m['colours'] > 100:
            print('   look again: a gradient or soft edges, not pixel art')


def repeat(out, paths, across=12, down=8):
    tiles = [load(p) for p in paths]
    w, h = tiles[0].size
    if any(t.size != (w, h) for t in tiles):
        die('the variants of a tile have one size')
    field, seed = Image.new('RGBA', (w * across, h * down)), 7
    for i in range(across * down):
        seed = seed * 1103515245 + 12345 & 0x7fffffff
        t = tiles[(seed >> 16) % len(tiles)]
        field.paste(t, (i % across * w, i // across * h))
    for k, r in enumerate(REFS[:2]):           # (somebody on it: the ground must not compete with them)
        q = os.path.join(PEOPLE, r + '.png')
        if os.path.exists(q):
            f = frames_of(load(q))[0]
            field.paste(f, (field.width // 3 * (k + 1), field.height // 2 - 16), f)
    big = field.resize((field.width * 3, field.height * 3), Image.NEAREST)
    sheet = Image.new('RGB', (big.width * 2 + 8, big.height + field.height + 8), (20, 20, 28))
    sheet.paste(big.convert('RGB'), (0, 0))
    sheet.paste(big.convert('L').convert('RGB'), (big.width + 8, 0))
    sheet.paste(field.convert('RGB'), (0, big.height + 8))
    sheet.save(out)
    print('wrote %s: large, in grey, and at true size' % out)


def film(out, path, times):
    im = load(path)
    n, w = len(times), im.height
    if im.width != n * w:
        die('%dx%d is not %d square frames' % (im.width, im.height, n))
    fr = [im.crop((i * w, 0, i * w + w, w)) for i in range(n)]
    area = [sum(1 for a in pixels(f.getchannel('A')) if a) for f in fr]
    fails, notes = [], []
    if any(0 < a < 255 for a in pixels(im.getchannel('A'))):
        fails.append('half-clear pixels: an effect ends by breaking up and shrinking, not by fading')
    if not all(area):
        fails.append('frame %d is empty' % (area.index(0) + 1))
    peak = area.index(max(area))
    begun = sum(times[:peak])
    print('%s: %d frames, %d ms; pixels a frame %s; biggest is frame %d, at %d ms' % (path, n, sum(times) * 1000 / 60, area, peak + 1, begun * 1000 / 60))
    if begun > sum(times) * .4:
        notes.append('it is still growing after %d%% of its time: a hit is at its biggest almost at once' % (100 * begun / sum(times)))
    if area[-1] > max(area) * .25:
        notes.append('the last frame is still %d%% of the biggest: it will vanish with a pop' % (100 * area[-1] / max(area)))
    if times[-1] < times[0]:
        notes.append('the end goes by faster than the start: begin quick, end slow')
    for i, f in enumerate(fr):
        b = f.getbbox()
        if b and (b[0] == 0 or b[1] == 0 or b[2] == w or b[3] == w):
            notes.append('frame %d touches the side of its box: is it cut off?' % (i + 1))
    for f in fails:
        print('   must fix: ' + f)
    for t in notes:
        print('   look again: ' + t)
    z = max(1, 160 // w)
    if out.endswith('.gif'):
        cells = []
        for f in fr + [Image.new('RGBA', (w, w))]:
            c = Image.new('RGBA', (w * z, w * z), (67, 129, 59, 255))
            f = f.resize(c.size, Image.NEAREST)
            c.paste(f, (0, 0), f)
            cells.append(c.convert('RGB'))
        cells[0].save(out, save_all=True, append_images=cells[1:], duration=[max(20, round(t / 6) * 10) for t in times] + [500], loop=0)
    else:
        sheet = Image.new('RGBA', (n * (w * z + 4), 2 * (w * z + 4) + w + 4), (67, 129, 59, 255))
        sheet.paste((26, 34, 44, 255), (0, w * z + 4, sheet.width, sheet.height))
        for i, f in enumerate(fr):
            g = f.resize((w * z, w * z), Image.NEAREST)
            for b in (0, 1):
                sheet.paste(g, (i * (w * z + 4), b * (w * z + 4)), g)
            sheet.paste(f, (i * (w + 4), 2 * (w * z + 4)), f)
        sheet.save(out)
    print('wrote %s' % out)
    return 1 if fails else 0


def main():
    a = sys.argv[1:]
    if len(a) >= 2 and a[0] == 'study':
        study(a[1], int(a[2]) if len(a) > 2 else 0)
    elif len(a) == 3 and a[0] == 'make':
        make(a[1], a[2])
    elif len(a) >= 2 and a[0] == 'check':
        sys.exit(check(a[1:]))
    elif len(a) >= 3 and a[0] == 'preview':
        preview(a[1], a[2:])
    elif len(a) >= 2 and a[0] == 'texture':
        texture(a[1:])
    elif len(a) >= 3 and a[0] == 'repeat':
        repeat(a[1], a[2:])
    elif len(a) == 4 and a[0] == 'film':
        sys.exit(film(a[1], a[2], [int(t) for t in a[3].split(',')]))
    else:
        sys.exit(__doc__)


if __name__ == '__main__':
    main()
