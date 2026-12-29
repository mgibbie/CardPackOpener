#!/usr/bin/env python3
"""Sheets for the people of JOHTO, JOHKANTO and HOENN who drew as a stranger (the generic man or trainer).

    python tools/import_people_faces.py --fan <Fire Ash's Graphics/Characters> --emerald <pokeemerald>
                                         --firered <pokefirered> [--write] [--sheet out.png]

HOENN's are pokeemerald's own sheets, copied as they are. JOHTO's named people come from Pokemon Fire Ash (by
Reinhartmax, Grip and JasonParadox64; credited in Plans/ART_CREDITS.md), whose sheets are 4x4 at twice our size: rows
down / left / right / up, columns stand / step / stand / step. Ours is a row of nine 16x32 cells: down, up, left, then two
steps each of down, up, left. Ten of them have no back view there (the "up" row repeats the front): BACK draws one from
the person's own colours, the hair closed over the face and the coat over the front. Written to overworld/people_extra.
"""
import argparse, os, shutil
from collections import Counter
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '..', 'overworld', 'people_extra')
TALL = 22   # rows of a person brought down from the bigger drawings (ours stand 20-22)
EMERALD = {
    'maxie': 'team_magma/maxie', 'archie': 'team_aqua/archie', 'wally': 'wally', 'artist': 'artist',
    'devon_employee': 'devon_employee', 'reporter_m': 'reporter_m', 'hot_springs_old_woman': 'hot_springs_old_woman',
    'rooftop_sale_woman': 'rooftop_sale_woman', 'sidney': 'elite_four/sidney', 'phoebe': 'elite_four/phoebe',
    'glacia': 'elite_four/glacia', 'drake': 'elite_four/drake', 'rival_brendan': 'brendan/walking', 'rival_may': 'may/walking',
}
FAN = {
    'falkner': 'SECRET_Falkner', 'bugsy': 'SECRET_Bugsy', 'whitney': 'SECRET_Whitney', 'morty': 'SECRET_Morty',
    'chuck': 'SECRET_Chuck', 'pryce': 'SECRET_Pryce', 'clair': 'SECRET_Clair', 'will': 'SECRET_Will', 'karen': 'SECRET_Karen',
    'eusine': 'SECRET_Eusine', 'silver': 'trchar142', 'chris': 'trchar141', 'janine': 'NPC 63',
    'sage': 'NPC GC 10', 'elder': 'trchar102', 'kimono_girl': 'trchar085',
}
# FireRed's own: two POKeMON its towns keep (three 16x16 cells) and the things a story stands on a map
FIRERED = {
    'people_extra/nidoran_f': 'pokemon/nidoran_f', 'people_extra/nidoran_m': 'pokemon/nidoran_m',
    'fx/ruby': 'misc/ruby', 'fx/sapphire': 'misc/sapphire', 'fx/birth_island_stone': 'misc/birth_island_stone',
}
# The ten with no back. Letters name the colours of the front drawing in the order they are met, row by row (see `letters`).
# Each line: rows from-to, columns from-to (of the drawing, cropped), the colours to paint over, what with, and the
# colour of the folds or strands (every fourth column).
BACK = {
    'falkner': ['9-12 8-14 fghi a c', '13-15 7-14 bfghij c a', '16-17 7-12 fghj # #', '18-23 5-14 #ghi k k'],
    'bugsy': ['7-11 4-13 ghif a c', '12-12 4-13 hieg a e', '13-14 5-12 hg d d', '15-15 6-11 l k k', '16-18 5-12 imnjk m k', '19-19 7-10 kn k m'],
    'whitney': ['8-10 6-17 fg a d', '11-13 7-16 #cfghi d a', '14-14 9-14 fg # #', '15-15 8-15 i h h', '16-18 9-14 #jhd d d', '19-19 11-12 # k k'],
    'morty': ['8-11 7-13 bcd# f f', '12-14 4-13 ijbgeh# c d', '15-16 4-13 ikg d b', '17-17 8-9 k e e', '18-19 8-12 ac f f'],
    'chuck': ['7-14 7-16 dgfhi# b a', '12-13 6-17 dgfhi# b a', '15-15 10-13 f b c'],
    'pryce': ['6-11 5-15 ce a b', '12-13 4-16 cefhg a b', '14-15 6-14 cdefg b b', '16-18 7-13 bdgcf h h', '19-24 7-13 bkji h i'],
    'clair': ['9-14 7-16 ghi#f a d', '15-16 7-16 jgh # #', '4-12 11-12 *a d d', '4-12 10-10 *a # #', '4-12 13-13 *a # #', '13-13 11-12 * # #',
              '17-18 8-15 #dijkfl k l', '19-24 7-16 adfgmlk# k l'],
    'will': ['6-9 4-13 fg# b d', '10-13 3-14 efghij# d b', '14-14 5-12 fgj a a', '15-15 8-9 j # #', '16-20 5-12 mnohiqlrad# p o', '21-21 6-11 l p p'],
    'karen': ['7-13 4-13 efghi# a b', '14-18 4-13 defgjklm b a', '19-20 6-11 dnoj b #', '21-21 7-10 ef q q'],
    'eusine': ['6-13 3-13 efgih# b a', '14-14 4-13 egf a a', '15-15 4-11 cef # #', '16-17 4-13 cglm j k', '18-23 4-13 clmopk j k', '24-25 5-12 copk k k'],
}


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
                    p = P[xx, yy]; k = p[:3] if p[3] > 127 else None
                    t[k] += ax * ay * (1.25 if k and sum(k) < 120 else 1)
            k = t.most_common(1)[0][0]
            if k: out.putpixel((x, y), k + (255,))
    return out


def is_skin(p):
    r, g, b = p[:3]
    return p[3] > 0 and r > 170 and r - b > 25 and r >= g and g > 95 and g - b > 5


def letters(front):
    """the front drawing's colours by letter, in the order they are met"""
    key = {}
    for y in range(front.height):
        for x in range(front.width):
            p = front.getpixel((x, y))
            if p[3] > 127 and p[:3] not in key: key[p[:3]] = '#abcdefghijklmnopqrstuvwxyz'[len(key)]
    return key


def back(front, key, rules):
    """the same person from behind: their front with the face and the clothes' front painted over, and turned round"""
    out, col, mid = front.copy(), {v: k + (255,) for k, v in key.items()}, front.width // 2
    for rule in rules:
        rows, cols, over, fill, fold = rule.split()
        (r0, r1), (c0, c1) = (map(int, v.split('-')) for v in (rows, cols))
        for y in range(r0, r1 + 1):
            for x in range(c0, c1 + 1):
                p = front.getpixel((x, y))
                if p[3] > 127 and (over[0] == '*' or key[p[:3]] in over): out.putpixel((x, y), col[fold if (x - mid) % 4 == 2 else fill])
    return out.transpose(Image.FLIP_LEFT_RIGHT)


def person(path, rules=None):
    s = Image.open(path).convert('RGBA')
    w, h = s.width // 4, s.height // 4
    frame = lambda col, row: s.crop((col * w, row * h, col * w + w, row * h + h)).resize((w // 2, h // 2), 0)
    order = [(0, 0), (0, 3), (0, 1), (1, 0), (3, 0), (1, 3), (3, 3), (1, 1), (3, 1)]
    raw = [frame(c, 0 if r == 3 and rules else r) for c, r in order]
    boxes = [f.getbbox() for f in raw]
    tall = max(b[3] - b[1] for b in boxes[:3])
    key = letters(raw[0].crop(boxes[0])) if rules else None
    cut = []
    for i, (f, b) in enumerate(zip(raw, boxes)):
        c, dx = f.crop(b), (b[0] + b[2]) / 2 - f.width / 2
        if rules and order[i][1] == 3:
            # the steps are the same drawing with the feet moved: lined up on the first one's left edge and top
            for p in c.getdata():
                if p[3] > 127: assert p[:3] in key, (path, p)
            c = back(c, key, rules); dx = -dx
        if tall > 25:
            c = shrink(c, max(1, round((b[3] - b[1]) * TALL / tall))); dx *= TALL / tall
            if i in (0, 3, 4): c = eyes(c)
        cut.append((c, dx))
    cell = 16 if max(c.width + 2 * abs(dx) for c, dx in cut) <= 17 else 32
    out = Image.new('RGBA', (cell * 9, 32), (0, 0, 0, 0))
    for i, ((c, dx), b) in enumerate(zip(cut, boxes)):
        up = min(1, max(0, boxes[0][3] - b[3]))   # a step may lift the drawing a row
        box = Image.new('RGBA', (cell, 32), (0, 0, 0, 0))
        box.paste(c, (int(round(cell / 2 - c.width / 2 + dx)), 32 - c.height - up), c)
        out.paste(box, (i * cell, 0))
    return out


def eyes(c):
    """bringing a face down loses its eyes: put them back, two dark squares high, in the middle of the face"""
    P, rows = c.load(), []
    for y in range(int(c.height * 0.35), int(c.height * 0.68)):
        if sum(is_skin(P[x, y]) for x in range(c.width)) >= 3: rows.append(y)
    if not rows: return c
    y, mid = rows[len(rows) // 2 - (1 if len(rows) > 2 else 0)], c.width / 2 - 0.5
    for x in (int(mid - 1.5), int(mid + 2)):
        for yy in (y, y + 1): P[x, yy] = (40, 40, 56, 255)
    return c


def see_through(path):
    """a paletted sheet with its first colour, the one the GBA never draws, taken out"""
    im = Image.open(path)
    assert im.mode == 'P', path
    out = im.convert('RGBA')
    out.putdata([(0, 0, 0, 0) if i == 0 else p for i, p in zip(im.getdata(), out.getdata())])
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--fan', required=True); ap.add_argument('--emerald', required=True); ap.add_argument('--firered', required=True)
    ap.add_argument('--write', action='store_true'); ap.add_argument('--sheet')
    a = ap.parse_args()
    made = {k: person(os.path.join(a.fan, v + '.png'), BACK.get(k)) for k, v in FAN.items()}
    if a.sheet:
        im = Image.new('RGB', (9 * 96, len(made) * 100), (120, 160, 120))
        for i, v in enumerate(made.values()):
            w = v.width // 9
            for j in range(9):
                f = v.crop((j * w, 0, j * w + w, 32)).resize((w * 3, 96), 0)
                im.paste(f, (j * 96 + 48 - f.width // 2, i * 100), f)
        im.save(a.sheet)
    if a.write:
        for k, v in made.items(): v.save(os.path.join(OUT, k + '.png'), optimize=True)
        for k, v in EMERALD.items():
            shutil.copyfile(os.path.join(a.emerald, 'graphics/object_events/pics/people', v + '.png'), os.path.join(OUT, k + '.png'))
        for k, v in FIRERED.items():
            see_through(os.path.join(a.firered, 'graphics/object_events/pics', v + '.png')).save(os.path.join(OUT, '..', k + '.png'), optimize=True)
    print(f'{len(made)} drawn, {len(EMERALD) + len(FIRERED)} copied' + (' and written' if a.write else ''))


if __name__ == '__main__':
    main()
