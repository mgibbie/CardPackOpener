#!/usr/bin/env python3
"""Unova's people: the overworld sheets its scripts ask for that our game does not have.

    python tools/import_unova_people.py --fan <Fire Ash's Graphics/Characters> --src <BW3G> [--write] [--sheet out.png]

Unova's named cast come from Pokemon Fire Ash (GBA style, by Reinhartmax, Grip and JasonParadox64; the owner's
decision of 2026-12-28 is to import and credit them, see Plans/ART_CREDITS.md). RPG Maker sheets are 4x4 at twice
our size: rows down / left / right / up, columns stand / step / stand / step. Ours is one row of nine 16x32 cells:
down, up, left, then two steps each of down, up, left. A few of the cast are only drawn a head taller than our
people; those are brought down to our height. Things that are not people (a badge on a wall, a fossil, a fountain)
come from Black & White 3's own Game Boy art in its day colours. Sheets go to the gitignored overworld/data/people.
"""
import argparse, os, sys
from collections import Counter
from PIL import Image

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import import_unova as U

TALL = 22  # rows of a person brought down from the bigger drawings (ours stand 20-22)
# unova_<name>.png -> a Fire Ash sheet
FAN = {
    'cheren': 'trchar131', 'marlon': 'trchar171', 'alder': 'trchar221', 'hilbert': 'trchar150', 'hilda': 'trchar151',
    'nate': 'trchar152', 'rosa': 'trchar153', 'caitlin': 'trchar192', 'cynthia': 'trchar198', 'colress': 'trchar136',
    'bianca': 'NPC 70', 'iris': 'trchar220', 'cilan': 'trchar120', 'chili': 'trchar122', 'cress': 'trchar123',
    'lenora': 'trchar124', 'burgh': 'trchar125', 'elesa': 'trchar126', 'clay': 'trchar127', 'skyla': 'trchar128',
    'brycen': 'trchar129', 'roxie': 'trchar130', 'ingo': 'trchar133', 'emmet': 'trchar134',
    'n': 'SECRET_N', 'grimsley': 'SECRET_Grimsley', 'marshal': 'SECRET_Marshal', 'shauntal': 'SECRET_Shauntal',
    'hugh': 'SECRET_Hugh', 'drayden': 'SECRET_Drayden', 'juniper': 'SECRET_Juniper', 'benga': 'SECRET_Benga',
    'ghetsis': 'SECRET_Ghetsis',
    # BW3G's own cast and its Team Plasma
    'infer': 'NPC 62', 'infer_sage': 'NPC 64', 'vio': 'NPC 56', 'triad': 'NPC 55', 'pzma_sage': 'trchar102',
    'rood': 'NPC 10', 'roughneck': 'NPC 13', 'pharmacist': 'trainer_BURGLAR',
}
# unova_<name>.png -> a still from BW3G's own sheets, in its palette
PROPS = {**{f'badge_{n}': (f'badge_{n}', 'rock') for n in range(1, 9)}, **{f'badge_{n}_g': (f'badge_{n}', 'tree') for n in range(1, 9)},
         'fossil': ('fossil', 'rock'), 'fountain': ('fountain', 'blue'), 'fan': ('fan', 'blue')}
PALS = {'rock': [(27, 31, 27), (24, 18, 7), (20, 15, 3), (7, 7, 7)], 'tree': [(22, 31, 10), (12, 25, 1), (5, 14, 0), (7, 7, 7)],
        'blue': [(27, 31, 27), (31, 19, 10), (10, 9, 31), (0, 0, 0)]}


def shrink(c, h):
    """a drawing brought down to h rows: each new square takes the colour that fills most of it, outlines favoured"""
    f, w = c.height / h, max(1, round(c.width / (c.height / h)))
    fx, out, P = c.width / w, Image.new('RGBA', (w, h), (0, 0, 0, 0)), c.load()
    for y in range(h):
        for x in range(w):
            t = Counter()
            for yy in range(int(y * f), min(c.height, int((y + 1) * f + 0.999))):
                for xx in range(int(x * fx), min(c.width, int((x + 1) * fx + 0.999))):
                    ax, ay = min(xx + 1, (x + 1) * fx) - max(xx, x * fx), min(yy + 1, (y + 1) * f) - max(yy, y * f)
                    if ax <= 0 or ay <= 0: continue
                    p = P[xx, yy]
                    k = p[:3] if p[3] > 127 else None
                    t[k] += ax * ay * (1.25 if k and sum(k) < 120 else 1)
            k = t.most_common(1)[0][0]
            if k: out.putpixel((x, y), k + (255,))
    return out


def is_skin(p):
    r, g, b, a = p
    return a > 0 and r > 170 and r - b > 25 and r >= g and g > 95 and g - b > 5


def eyes(c):
    """bringing a face down loses its eyes: put them back, two dark squares high, in the middle of the face"""
    P, rows = c.load(), []
    for y in range(int(c.height * 0.35), int(c.height * 0.68)):
        xs = [x for x in range(c.width) if is_skin(P[x, y])]
        if len(xs) >= 3: rows.append((y, xs))
    if not rows: return c
    y = rows[len(rows) // 2 - (1 if len(rows) > 2 else 0)][0]
    mid = c.width / 2 - 0.5
    for x in (int(mid - 1.5), int(mid + 2)):
        for yy in (y, y + 1): P[x, yy] = (40, 40, 56, 255)
    return c


def person(path):
    s = Image.open(path).convert('RGBA')
    w, h = s.width // 4, s.height // 4
    def frame(col, row):
        c = s.crop((col * w, row * h, col * w + w, row * h + h))
        return c.resize((w // 2, h // 2), 0)
    order = [(0, 0), (0, 3), (0, 1), (1, 0), (3, 0), (1, 3), (3, 3), (1, 1), (3, 1)]
    raw = [frame(*o) for o in order]
    tall = max(f.getbbox()[3] - f.getbbox()[1] for f in raw[:3])
    boxes = [f.getbbox() for f in raw]
    cut = []
    for i, (f, b) in enumerate(zip(raw, boxes)):
        c, dx = f.crop(b), (b[0] + b[2]) / 2 - f.width / 2
        if tall > 25:
            c = shrink(c, max(1, round((b[3] - b[1]) * TALL / tall)))
            dx *= TALL / tall
            if i in (0, 3, 4): c = eyes(c)
        cut.append((c, dx))
    wide = max(c.width + 2 * abs(dx) for c, dx in cut)
    cell = 16 if wide <= 17 else 32
    out = Image.new('RGBA', (cell * 9, 32), (0, 0, 0, 0))
    foot = boxes[0][3]
    for i, ((c, dx), b) in enumerate(zip(cut, boxes)):
        x = int(round(cell / 2 - c.width / 2 + dx))
        up = min(1, max(0, foot - b[3]))  # a step may lift the drawing a row
        box = Image.new('RGBA', (cell, 32), (0, 0, 0, 0))
        box.paste(c, (x, 32 - c.height - up), c)
        out.paste(box, (i * cell, 0))
    return out


def prop(src, name, pal):
    s = Image.open(os.path.join(src, 'gfx', 'sprites', name + '.png')).convert('L').crop((0, 0, 16, 16))
    cols, out = PALS[pal], Image.new('RGBA', (16 * 9, 32), (0, 0, 0, 0))
    for i in range(9):
        for y in range(16):
            for x in range(16):
                v = 3 - min(3, s.getpixel((x, y)) // 64)
                if v: out.putpixel((i * 16 + x, y + 16), U.rgb5(cols[v]) + (255,))
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--fan', required=True); ap.add_argument('--src', required=True)
    ap.add_argument('--write', action='store_true'); ap.add_argument('--sheet')
    a = ap.parse_args()
    made = {k: person(os.path.join(a.fan, v + '.png')) for k, v in FAN.items()}
    made.update({k: prop(a.src, *v) for k, v in PROPS.items()})
    if a.sheet:
        im = Image.new('RGB', (3 * 300 * 2, ((len(made) + 2) // 3) * 70), (200, 220, 200))
        for i, (k, v) in enumerate(made.items()):
            v = v.resize((v.width * 2, v.height * 2), 0)
            im.paste(v, (i % 3 * 600, i // 3 * 70), v)
        im.save(a.sheet)
    if a.write:
        for k, v in made.items(): v.save(os.path.join(U.DATA, 'people', f'unova_{k}.png'), optimize=True)
    print(f'{len(made)} sheets' + (' written' if a.write else ''))


if __name__ == '__main__':
    main()
