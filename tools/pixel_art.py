"""Pixel art for the site's games, in the style of the overworld's own people (.claude/skills/pixel-art/SKILL.md).

  python tools/pixel_art.py study   <sheet.png> [frame]         print one frame as a spec (palette + grid) to learn from
  python tools/pixel_art.py make    <spec.txt> <out.png>        build a sprite (one frame, or a sheet of frames) from a spec
  python tools/pixel_art.py check   <png> [more.png ...]        hold a sprite to the house style; exit 1 on a failure
  python tools/pixel_art.py preview <out.png> <png> [more ...]  draw sprites large, on grass and on the dark UI, beside the
                                                                game's own people, to LOOK at before anything is committed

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
    if not any(p[3] == 0 for p in im.getdata()):
        fails.append('no clear background: a page would show it on a box')
    if any(0 < p[3] < 255 for p in im.getdata()):
        fails.append('soft edges: every pixel is fully there or fully clear')
    cols = set(p[:3] for p in im.getdata() if p[3])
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
    else:
        sys.exit(__doc__)


if __name__ == '__main__':
    main()
